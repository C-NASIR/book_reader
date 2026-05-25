import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  fetchBookBuffer,
  fetchSavedBooks,
  uploadBookFile,
} from "./features/library/booksApi";
import { LibraryView } from "./features/library/LibraryView/LibraryView";
import { readBookDetails } from "./features/reader/epubReader";
import { ReaderLayout } from "./features/reader/ReaderLayout/ReaderLayout";
import { useEpubReader } from "./features/reader/useEpubReader";
import { createRouteKey } from "./shared/routing/routeKeys";
import {
  defaultThemeKey,
  isThemeKey,
  themes,
  type ReaderTheme,
  type ThemeKey,
} from "./shared/theme/themes";
import type { PendingBook, SavedBook } from "./shared/types/books";

const themeStorageKey = "reader-theme";

function readerPath(bookRouteName: string, sectionRouteKey?: string) {
  return sectionRouteKey
    ? `/reader/${bookRouteName}/${sectionRouteKey}`
    : `/reader/${bookRouteName}`;
}

type AppRoutesProps = {
  onThemeChange: (themeKey: ThemeKey) => void;
  theme: ReaderTheme;
  themeKey: ThemeKey;
};

function AppRoutes({ onThemeChange, theme, themeKey }: AppRoutesProps) {
  const navigate = useNavigate();
  const [savedBooks, setSavedBooks] = useState<SavedBook[]>([]);
  const [pendingBook, setPendingBook] = useState<PendingBook | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const openedBookRef = useRef<string | null>(null);

  const reader = useEpubReader({
    onError: setError,
    setLoading: setIsLoading,
    theme,
  });

  const uploadLabel = useMemo(() => {
    if (isLoading) {
      return "Opening...";
    }

    return savedBooks.length > 0 ? "Upload EPUB3" : "Add first EPUB3";
  }, [isLoading, savedBooks.length]);

  const refreshLibrary = useCallback(async () => {
    try {
      const books = await fetchSavedBooks();
      setSavedBooks(books);

      const detailedBooks = await Promise.all(books.map(readBookDetails));
      setSavedBooks(detailedBooks);
    } catch {
      setError("Could not load saved books.");
    }
  }, []);

  async function saveUploadedFile(file: File) {
    setIsLoading(true);
    setError("");

    try {
      const nextPendingBook = await uploadBookFile(file);
      await refreshLibrary();
      setPendingBook(nextPendingBook);
      openedBookRef.current = null;
      navigate(readerPath(nextPendingBook.routeName));
    } catch {
      setError("Could not save this EPUB file.");
    } finally {
      setIsLoading(false);
    }
  }

  async function loadSavedBook(book: SavedBook) {
    setIsLoading(true);
    setError("");

    try {
      const nextPendingBook = await fetchBookBuffer(book);
      setPendingBook(nextPendingBook);
      openedBookRef.current = null;
      navigate(readerPath(nextPendingBook.routeName));
    } catch {
      setError("Could not open this saved book.");
    } finally {
      setIsLoading(false);
    }
  }

  function showLibrary() {
    setPendingBook(null);
    openedBookRef.current = null;
    reader.closeBook();
    navigate("/");
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshLibrary();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [refreshLibrary]);

  return (
    <Routes>
      <Route
        element={
          <LibraryView
            books={savedBooks}
            error={error}
            isLoading={isLoading}
            onOpenBook={(book) => void loadSavedBook(book)}
            onThemeChange={onThemeChange}
            onUploadBook={(file) => void saveUploadedFile(file)}
            themeKey={themeKey}
            uploadLabel={uploadLabel}
          />
        }
        path="/"
      />
      <Route element={<Navigate replace to="/" />} path="/reader" />
      <Route
        element={
          <ReaderRoute
            error={error}
            openedBookRef={openedBookRef}
            pendingBook={pendingBook}
            reader={reader}
            savedBooks={savedBooks}
            setError={setError}
            showLibrary={showLibrary}
            onThemeChange={onThemeChange}
            themeKey={themeKey}
          />
        }
        path="/reader/:bookRouteName"
      />
      <Route
        element={
          <ReaderRoute
            error={error}
            openedBookRef={openedBookRef}
            pendingBook={pendingBook}
            reader={reader}
            savedBooks={savedBooks}
            setError={setError}
            showLibrary={showLibrary}
            onThemeChange={onThemeChange}
            themeKey={themeKey}
          />
        }
        path="/reader/:bookRouteName/:sectionRouteKey"
      />
      <Route element={<Navigate replace to="/" />} path="*" />
    </Routes>
  );
}

type ReaderRouteProps = {
  error: string;
  openedBookRef: React.MutableRefObject<string | null>;
  pendingBook: PendingBook | null;
  reader: ReturnType<typeof useEpubReader>;
  savedBooks: SavedBook[];
  setError: (message: string) => void;
  showLibrary: () => void;
  onThemeChange: (themeKey: ThemeKey) => void;
  themeKey: ThemeKey;
};

function ReaderRoute({
  error,
  openedBookRef,
  pendingBook,
  reader,
  savedBooks,
  setError,
  showLibrary,
  onThemeChange,
  themeKey,
}: ReaderRouteProps) {
  const navigate = useNavigate();
  const { bookRouteName = "", sectionRouteKey } = useParams();

  useEffect(() => {
    if (
      !bookRouteName ||
      !reader.viewerRef.current ||
      openedBookRef.current === bookRouteName
    ) {
      return;
    }

    const pendingRouteBook =
      pendingBook?.routeName === bookRouteName ? pendingBook : null;
    const savedRouteBook = savedBooks.find(
      (book) => createRouteKey(book.name) === bookRouteName,
    );

    if (!pendingRouteBook && !savedRouteBook) {
      return;
    }

    let ignore = false;

    async function openRouteBook() {
      try {
        const routeBook =
          pendingRouteBook ?? (await fetchBookBuffer(savedRouteBook!));

        if (ignore) {
          return;
        }

        openedBookRef.current = bookRouteName;
        const openedSection = await reader.openBook(routeBook, sectionRouteKey);

        if (openedSection && openedSection.routeKey !== sectionRouteKey) {
          navigate(readerPath(bookRouteName, openedSection.routeKey), {
            replace: true,
          });
        }
      } catch {
        setError("Could not open this saved book.");
      }
    }

    void openRouteBook();

    return () => {
      ignore = true;
    };
  }, [
    bookRouteName,
    navigate,
    openedBookRef,
    pendingBook,
    reader,
    savedBooks,
    sectionRouteKey,
    setError,
  ]);

  useEffect(() => {
    if (
      openedBookRef.current !== bookRouteName ||
      !sectionRouteKey ||
      reader.toc.length === 0
    ) {
      return;
    }

    const selectedSectionRouteKey = sectionRouteKey;
    const fallbackSection = reader.toc[0];

    async function showRouteSection() {
      const section = await reader.showSection(selectedSectionRouteKey);

      if (!section && fallbackSection) {
        navigate(readerPath(bookRouteName, fallbackSection.routeKey), {
          replace: true,
        });
      }
    }

    void showRouteSection();
  }, [bookRouteName, navigate, openedBookRef, reader, sectionRouteKey]);

  return (
    <ReaderLayout
      activeHref={reader.activeHref}
      error={error}
      fontSize={reader.fontSize}
      onBackToLibrary={showLibrary}
      onFontSizeChange={reader.setFontSize}
      onShowSection={(routeKey) => {
        navigate(readerPath(bookRouteName, routeKey));
      }}
      onThemeChange={onThemeChange}
      themeKey={themeKey}
      toc={reader.toc}
      viewerRef={reader.viewerRef}
    />
  );
}

function getStoredThemeKey() {
  if (typeof window === "undefined") {
    return defaultThemeKey;
  }

  const storedThemeKey = window.localStorage.getItem(themeStorageKey);
  return isThemeKey(storedThemeKey) ? storedThemeKey : defaultThemeKey;
}

function App() {
  const [themeKey, setThemeKey] = useState<ThemeKey>(getStoredThemeKey);
  const theme = themes[themeKey];

  useEffect(() => {
    window.localStorage.setItem(themeStorageKey, themeKey);
  }, [themeKey]);

  return (
    <div
      style={
        {
          "--theme-background": theme.background,
          "--theme-text": theme.text,
        } as CSSProperties
      }
    >
      <BrowserRouter>
        <AppRoutes
          onThemeChange={setThemeKey}
          theme={theme}
          themeKey={themeKey}
        />
      </BrowserRouter>
    </div>
  );
}

export default App;
