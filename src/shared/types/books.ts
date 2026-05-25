export type SavedBook = {
  coverUrl?: string;
  creator?: string;
  name: string;
  size: number;
  title?: string;
  uploadedAt: string;
  url: string;
};

export type PendingBook = {
  buffer: ArrayBuffer;
  routeName: string;
  name: string;
};

export type TocEntry = {
  href: string;
  id: string;
  label: string;
  level: number;
  routeKey: string;
};
