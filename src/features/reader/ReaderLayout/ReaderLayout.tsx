import type { RefObject } from "react";
import type { TocEntry } from "../../../shared/types/books";
import type { ThemeKey } from "../../../shared/theme/themes";
import { ReaderSettings } from "../ReaderSettings/ReaderSettings";
import { ReaderSidebar } from "../ReaderSidebar/ReaderSidebar";
import { ReaderViewer } from "../ReaderViewer/ReaderViewer";
import styles from "./ReaderLayout.module.css";

type ReaderLayoutProps = {
  activeHref: string;
  error: string;
  fontSize: number;
  onBackToLibrary: () => void;
  onFontSizeChange: (fontSize: number) => void;
  onShowSection: (routeKey: string) => void;
  onThemeChange: (themeKey: ThemeKey) => void;
  themeKey: ThemeKey;
  toc: TocEntry[];
  viewerRef: RefObject<HTMLDivElement | null>;
};

export function ReaderLayout({
  activeHref,
  error,
  fontSize,
  onBackToLibrary,
  onFontSizeChange,
  onShowSection,
  onThemeChange,
  themeKey,
  toc,
  viewerRef,
}: ReaderLayoutProps) {
  return (
    <main className={styles.reader}>
      <ReaderSidebar
        activeHref={activeHref}
        onBackToLibrary={onBackToLibrary}
        onShowSection={onShowSection}
        toc={toc}
      />
      <ReaderViewer error={error} viewerRef={viewerRef} />
      <ReaderSettings
        fontSize={fontSize}
        onFontSizeChange={onFontSizeChange}
        onThemeChange={onThemeChange}
        themeKey={themeKey}
      />
    </main>
  );
}
