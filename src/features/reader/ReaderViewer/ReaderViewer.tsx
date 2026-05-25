import type { RefObject } from "react";
import styles from "./ReaderViewer.module.css";

type ReaderViewerProps = {
  error: string;
  viewerRef: RefObject<HTMLDivElement | null>;
};

export function ReaderViewer({ error, viewerRef }: ReaderViewerProps) {
  return (
    <section className={styles.content}>
      {error ? <p className={styles.message}>{error}</p> : null}
      <div className={styles.viewer} ref={viewerRef} />
    </section>
  );
}
