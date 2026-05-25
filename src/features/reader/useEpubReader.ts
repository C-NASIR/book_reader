import { useCallback, useEffect, useRef, useState } from "react";
import ePub, { type Book, type Rendition } from "epubjs";
import type { ReaderTheme } from "../../shared/theme/themes";
import type { PendingBook, TocEntry } from "../../shared/types/books";
import { flattenToc } from "./epubReader";

type UseEpubReaderOptions = {
  onError: (message: string) => void;
  setLoading: (loading: boolean) => void;
  theme: ReaderTheme;
};

function applyReaderTheme(rendition: Rendition, theme: ReaderTheme) {
  rendition.themes.register("app-theme", {
    "*": {
      "background-color": `${theme.background} !important`,
      color: `${theme.text} !important`,
    },
    a: {
      color: `${theme.text} !important`,
    },
    body: {
      "background-color": `${theme.background} !important`,
      color: `${theme.text} !important`,
    },
    html: {
      "background-color": `${theme.background} !important`,
    },
  });
  rendition.themes.select("app-theme");
}

export function useEpubReader({
  onError,
  setLoading,
  theme,
}: UseEpubReaderOptions) {
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const bookRef = useRef<Book | null>(null);
  const renditionRef = useRef<Rendition | null>(null);
  const [toc, setToc] = useState<TocEntry[]>([]);
  const [activeHref, setActiveHref] = useState("");
  const [fontSize, setFontSize] = useState(20);

  const closeBook = useCallback(() => {
    setToc([]);
    setActiveHref("");
    renditionRef.current?.destroy();
    bookRef.current?.destroy();
    renditionRef.current = null;
    bookRef.current = null;
    viewerRef.current?.replaceChildren();
  }, []);

  const openBook = useCallback(
    async (bookFile: PendingBook, initialSectionRouteKey?: string) => {
      if (!viewerRef.current) {
        return undefined;
      }

      setLoading(true);
      onError("");
      closeBook();

      try {
        const book = ePub(bookFile.buffer);
        const navigation = await book.loaded.navigation;
        const nextToc = flattenToc(navigation.toc);
        const rendition = book.renderTo(viewerRef.current, {
          flow: "scrolled",
          height: "100%",
          manager: "default",
          spread: "none",
          width: "100%",
        });

        bookRef.current = book;
        renditionRef.current = rendition;
        applyReaderTheme(rendition, theme);
        rendition.themes.fontSize(`${fontSize}px`);
        setToc(nextToc);

        const initialSection =
          nextToc.find((item) => item.routeKey === initialSectionRouteKey) ??
          nextToc[0];

        await rendition.display(initialSection?.href);
        setActiveHref(initialSection?.href ?? "");
        return initialSection;
      } catch {
        onError("Could not open this EPUB file.");
        return undefined;
      } finally {
        setLoading(false);
      }
    },
    [closeBook, fontSize, onError, setLoading, theme],
  );

  const showSection = useCallback(
    async (routeKey: string) => {
      if (!renditionRef.current) {
        return undefined;
      }

      const section = toc.find((item) => item.routeKey === routeKey);

      if (!section) {
        return undefined;
      }

      setActiveHref(section.href);
      await renditionRef.current.display(section.href);
      return section;
    },
    [toc],
  );

  useEffect(() => {
    renditionRef.current?.themes.fontSize(`${fontSize}px`);
  }, [fontSize]);

  useEffect(() => {
    if (renditionRef.current) {
      applyReaderTheme(renditionRef.current, theme);
    }
  }, [theme]);

  useEffect(() => closeBook, [closeBook]);

  return {
    activeHref,
    closeBook,
    fontSize,
    openBook,
    setFontSize,
    showSection,
    toc,
    viewerRef,
  };
}
