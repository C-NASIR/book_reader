import styles from "./UploadButton.module.css";

type UploadButtonProps = {
  disabled: boolean;
  label: string;
  onUpload: (file: File) => void;
};

export function UploadButton({ disabled, label, onUpload }: UploadButtonProps) {
  return (
    <label className={styles.uploadButton}>
      <input
        accept=".epub,application/epub+zip"
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];

          if (file) {
            onUpload(file);
          }

          event.currentTarget.value = "";
        }}
        type="file"
      />
      {label}
    </label>
  );
}
