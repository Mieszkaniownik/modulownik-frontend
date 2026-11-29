import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";

const base = process.env.FRONTEND_BASE ?? "/";

const apiProxy = {
  target: process.env.BACKEND_INTERNAL ?? "http://localhost:3000",
  changeOrigin: true,
};

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": apiProxy,
      ...(base === "/"
        ? {}
        : {
            [`${base}api`]: {
              ...apiProxy,
              rewrite: (path) => path.replace(`${base}api`, "/api"),
            },
          }),
    },
  },
});
