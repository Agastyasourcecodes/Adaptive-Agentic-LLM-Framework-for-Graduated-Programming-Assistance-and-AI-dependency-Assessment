import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function javaRunnerTypeExport() {
  return {
    name: "java-runner-type-export",
    enforce: "pre",
    transform(code, id) {
      if (!id.split("?")[0].endsWith("/node_modules/java-runner/src/parser/index.ts")) return null;
      // Upstream's bundled build elides this TypeScript-only re-export.
      return code.replace("export { CompilationUnit }", "export type { CompilationUnit }");
    }
  };
}

export default defineConfig({
  plugins: [react(), javaRunnerTypeExport()],
  worker: { format: "es", plugins: () => [javaRunnerTypeExport()] },
  optimizeDeps: {
    // Keep QuickJS's relative WebAssembly URL beside its module in dev.
    exclude: ["quickjs-emscripten", "@jitl/quickjs-wasmfile-release-sync", "java-runner"],
    include: ["JSCPP", "skulpt"],
    esbuildOptions: { define: { global: "globalThis" } }
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true
      }
    }
  }
});
