import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  esbuild: {
    // Increase log level for better error reporting
    logLevel: 'info',
    // Allow JSX in .js files
    loader: 'tsx',
    include: /\.(tsx?|jsx?)$/,
  },
  build: {
    // Use esbuild for better error reporting
    minify: false,
    sourcemap: true,
  },
}));
