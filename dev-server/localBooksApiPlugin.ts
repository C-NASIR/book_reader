import { createReadStream } from "node:fs";
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import type { IncomingMessage } from "node:http";
import path from "node:path";
import type { Plugin } from "vite";

const booksDirectory = path.resolve(process.cwd(), "books");

function safeBookName(fileName: string) {
  const parsed = path.parse(fileName);
  const baseName = parsed.name
    .replace(/[^a-z0-9-_ ]/gi, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);

  return `${baseName || "book"}-${Date.now()}.epub`;
}

function readRequestBody(request: IncomingMessage) {
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];

    request.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    request.on("end", () => resolve(Buffer.concat(chunks)));
    request.on("error", reject);
  });
}

async function listBooks() {
  await mkdir(booksDirectory, { recursive: true });
  const entries = await readdir(booksDirectory);
  const books = await Promise.all(
    entries
      .filter((entry) => entry.toLowerCase().endsWith(".epub"))
      .map(async (entry) => {
        const details = await stat(path.join(booksDirectory, entry));

        return {
          name: entry,
          size: details.size,
          uploadedAt: details.mtime.toISOString(),
          url: `/books/${encodeURIComponent(entry)}`,
        };
      }),
  );

  return books.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
}

function writeJson(response: import("node:http").ServerResponse, data: unknown) {
  response.setHeader("Content-Type", "application/json");
  response.end(JSON.stringify(data));
}

export function localBooksApiPlugin(): Plugin {
  return {
    name: "local-books-api",
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const requestUrl = request.url
          ? new URL(request.url, "http://localhost")
          : null;

        if (!requestUrl) {
          next();
          return;
        }

        if (requestUrl.pathname === "/api/books" && request.method === "GET") {
          writeJson(response, { books: await listBooks() });
          return;
        }

        if (
          requestUrl.pathname === "/api/books" &&
          request.method === "POST"
        ) {
          const originalName = request.headers["x-book-name"];

          if (
            typeof originalName !== "string" ||
            !originalName.toLowerCase().endsWith(".epub")
          ) {
            response.statusCode = 400;
            response.end("Expected an EPUB file.");
            return;
          }

          const body = await readRequestBody(request);
          const fileName = safeBookName(originalName);

          await mkdir(booksDirectory, { recursive: true });
          await writeFile(path.join(booksDirectory, fileName), body);

          writeJson(response, {
            book: {
              name: fileName,
              size: body.length,
              uploadedAt: new Date().toISOString(),
              url: `/books/${encodeURIComponent(fileName)}`,
            },
          });
          return;
        }

        if (
          requestUrl.pathname.startsWith("/books/") &&
          request.method === "GET"
        ) {
          const fileName = path.basename(
            decodeURIComponent(requestUrl.pathname.replace("/books/", "")),
          );
          const filePath = path.join(booksDirectory, fileName);

          if (!fileName.toLowerCase().endsWith(".epub")) {
            next();
            return;
          }

          response.setHeader("Content-Type", "application/epub+zip");
          createReadStream(filePath)
            .on("error", () => {
              response.statusCode = 404;
              response.end("Book not found.");
            })
            .pipe(response);
          return;
        }

        next();
      });
    },
  };
}
