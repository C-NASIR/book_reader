import type { PendingBook, SavedBook } from "../../shared/types/books";
import { createRouteKey } from "../../shared/routing/routeKeys";

export async function fetchSavedBooks() {
  const response = await fetch("/api/books");

  if (!response.ok) {
    throw new Error("Could not load saved books.");
  }

  const data = (await response.json()) as { books: SavedBook[] };
  return data.books;
}

export async function uploadBookFile(file: File): Promise<PendingBook> {
  const buffer = await file.arrayBuffer();
  const response = await fetch("/api/books", {
    body: buffer,
    headers: {
      "Content-Type": "application/epub+zip",
      "X-Book-Name": file.name,
    },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error("Upload failed.");
  }

  const data = (await response.json()) as { book: SavedBook };

  return {
    buffer,
    routeName: createRouteKey(data.book.name),
    name: file.name,
  };
}

export async function fetchBookBuffer(book: SavedBook): Promise<PendingBook> {
  const response = await fetch(book.url);

  if (!response.ok) {
    throw new Error("Book not found.");
  }

  return {
    buffer: await response.arrayBuffer(),
    routeName: createRouteKey(book.name),
    name: book.title || book.name,
  };
}
