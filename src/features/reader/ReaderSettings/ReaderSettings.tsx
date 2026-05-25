import styles from "./ReaderSettings.module.css";
import { ThemeSelect } from "../../../shared/theme/ThemeSelect";
import type { ThemeKey } from "../../../shared/theme/themes";

type ReaderSettingsProps = {
  fontSize: number;
  onFontSizeChange: (fontSize: number) => void;
  onThemeChange: (themeKey: ThemeKey) => void;
  themeKey: ThemeKey;
};

export function ReaderSettings({
  fontSize,
  onFontSizeChange,
  onThemeChange,
  themeKey,
}: ReaderSettingsProps) {
  return (
    <aside className={styles.settings} aria-label="Reader settings">
      <label className={styles.sizeControl}>
        <span>Text</span>
        <input
          aria-label="Text size"
          max="30"
          min="16"
          onChange={(event) => onFontSizeChange(Number(event.target.value))}
          step="1"
          type="range"
          value={fontSize}
        />
        <span>{fontSize}px</span>
      </label>
      <ThemeSelect onThemeChange={onThemeChange} themeKey={themeKey} />
    </aside>
  );
}
