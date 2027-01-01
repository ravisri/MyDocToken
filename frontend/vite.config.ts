import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const settings = loadEnv(mode, import.meta.dirname, "")
  const apiProxyTarget = settings.API_PROXY_TARGET || "http://localhost:4000"

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": resolve(import.meta.dirname, "./src"),
        "@shared": resolve(import.meta.dirname, "../shared"),
      },
    },
    server: {
      // Development only: the browser talks to Vite, and Vite passes /api to the backend.
      proxy: { "/api": { target: apiProxyTarget, changeOrigin: true } },
    },
  }
})
