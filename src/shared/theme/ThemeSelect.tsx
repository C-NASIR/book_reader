import type { CSSProperties } from "react";
import { themes, themeKeys, type ThemeKey } from "./themes";
import styles from "./ThemeSelect.module.css";

type ThemeSelectProps = {
  onThemeChange: (themeKey: ThemeKey) => void;
  themeKey: ThemeKey;
};

export function ThemeSelect({ onThemeChange, themeKey }: ThemeSelectProps) {
  return (
    <fieldset className={styles.themeSelect}>
      <legend>Theme</legend>
      <div className={styles.options}>
        {themeKeys.map((key) => {
          const theme = themes[key];

          return (
            <button
              aria-pressed={key === themeKey}
              className={styles.option}
              key={key}
              onClick={() => onThemeChange(key)}
              title={theme.label}
              type="button"
            >
              <span
                aria-hidden="true"
                className={styles.swatch}
                style={{
                  "--swatch-background": theme.background,
                  "--swatch-text": theme.text,
                } as CSSProperties}
              />
              <span>{theme.label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
