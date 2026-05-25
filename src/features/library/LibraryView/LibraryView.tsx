import type { SavedBook } from "../../../shared/types/books";
import { ThemeSelect } from "../../../shared/theme/ThemeSelect";
import type { ThemeKey } from "../../../shared/theme/themes";
import { BookCard } from "../BookCard/BookCard";
import { UploadButton } from "../UploadButton/UploadButton";
import styles from "./LibraryView.module.css";

type LibraryViewProps = {
  books: SavedBook[];
  error: string;
  isLoading: boolean;
  onOpenBook: (book: SavedBook) => void;
  onThemeChange: (themeKey: ThemeKey) => void;
  onUploadBook: (file: File) => void;
  themeKey: ThemeKey;
  uploadLabel: string;
};

export function LibraryView({
  books,
  error,
  isLoading,
  onOpenBook,
  onThemeChange,
  onUploadBook,
  themeKey,
  uploadLabel,
}: LibraryViewProps) {
  return (
    <main className={styles.library}>
      <section className={styles.content}>
        <header className={styles.header}>
          <div>
            <p className={styles.kicker}>Saved books</p>
            <h1>Library</h1>
          </div>
          <div className={styles.headerControls}>
            <ThemeSelect onThemeChange={onThemeChange} themeKey={themeKey} />
            <UploadButton
              disabled={isLoading}
              label={uploadLabel}
              onUpload={onUploadBook}
            />
          </div>
        </header>

        <div className={styles.rule} />

        {error ? <p className={styles.message}>{error}</p> : null}

        {books.length > 0 ? (
          <div className={styles.bookGrid}>
            {books.map((book) => (
              <BookCard book={book} key={book.name} onOpen={onOpenBook} />
            ))}
          </div>
        ) : (
          <p className={styles.message}>
            Upload an EPUB3 file to add it to your library.
          </p>
        )}
      </section>
    </main>
  );
}
