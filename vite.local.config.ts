import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
const development = process.env.STUDYSTEP_CHANNEL === "development";

export default defineConfig({
  define: { "import.meta.env.STUDYSTEP_DEVELOPER": JSON.stringify(development) },
  root: "local",
  base: "/",
  envDir: false,
  publicDir: "../public",
  plugins: [
    react(),
    {
      name: "check-consumer-modules",
      generateBundle(_, bundle) {
        if (development) return;
        for (const output of Object.values(bundle)) {
          if (output.type !== "chunk") continue;
          for (const id of Object.keys(output.modules)) {
            if (/\/(AgentWorkspace\.tsx|agents\.css|agent-workflow\.ts)$/.test(id.replaceAll("\\", "/"))) {
              this.error(`Development module in consumer build: ${id}`);
            }
          }
        }
      },
    },
  ],
  build: {
    outDir: "../.local-dist", emptyOutDir: true,
    sourcemap: development,
    minify: !development,
  },
  server: { host: "127.0.0.1", strictPort: true },
});
