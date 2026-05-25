import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { localBooksApiPlugin } from "./dev-server/localBooksApiPlugin";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localBooksApiPlugin()],
});
