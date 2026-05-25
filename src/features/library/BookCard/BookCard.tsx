import type { SavedBook } from "../../../shared/types/books";
import styles from "./BookCard.module.css";

type BookCardProps = {
  book: SavedBook;
  onOpen: (book: SavedBook) => void;
};

export function BookCard({ book, onOpen }: BookCardProps) {
  return (
    <button
      className={styles.bookCard}
      onClick={() => onOpen(book)}
      type="button"
    >
      <span className={styles.cover}>
        {book.coverUrl ? <img alt="" src={book.coverUrl} /> : <span>EPUB</span>}
      </span>
      <span className={styles.bookTitle}>{book.title || book.name}</span>
      {book.creator ? (
        <span className={styles.bookMeta}>{book.creator}</span>
      ) : null}
    </button>
  );
}
