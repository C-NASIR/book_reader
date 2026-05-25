import type { CSSProperties } from "react";
import type { TocEntry } from "../../../shared/types/books";
import styles from "./ReaderSidebar.module.css";

type ReaderSidebarProps = {
  activeHref: string;
  onBackToLibrary: () => void;
  onShowSection: (routeKey: string) => void;
  toc: TocEntry[];
};

export function ReaderSidebar({
  activeHref,
  onBackToLibrary,
  onShowSection,
  toc,
}: ReaderSidebarProps) {
  return (
    <aside className={styles.sidebar} aria-label="Book chapters">
      <button
        className={styles.brandButton}
        onClick={onBackToLibrary}
        type="button"
      >
        Reader
      </button>
      {toc.length > 0 ? (
        <ol className={styles.toc}>
          {toc.map((item, index) => (
            <li
              className={styles.tocItem}
              key={item.id}
              style={{ "--level": item.level } as CSSProperties}
            >
              <button
                className={
                  item.href === activeHref
                    ? `${styles.tocButton} ${styles.active}`
                    : styles.tocButton
                }
                onClick={() => onShowSection(item.routeKey)}
                type="button"
              >
                <span className={styles.tocDot} aria-hidden="true" />
                <span>
                  {index + 1}. {item.label}
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className={styles.sidebarHint}>Open a book to see chapters.</p>
      )}
    </aside>
  );
}
