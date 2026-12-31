import { defineConfig, type Plugin } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

/**
 * Next.js 16 resolves `import "server-only"` internally at build time without requiring
 * the npm package; provide a virtual no-op module so Vitest can analyze and test server modules.
 */
function serverOnlyMockPlugin(): Plugin {
  const virtualId = "\0server-only";
  return {
    name: "khodrochi-mock-server-only",
    resolveId(id) {
      if (id === "server-only") {
        return virtualId;
      }
    },
    load(id) {
      if (id === virtualId) {
        return "export {};";
      }
    },
  };
}

export default defineConfig({
  plugins: [serverOnlyMockPlugin(), tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/app/ui-kit/**"],
      reporter: ["text", "html"],
      // TESTING.md: pure logic in src/lib/ must stay at ≥ 90 % coverage.
      thresholds: {
        "src/lib/**": {
          statements: 90,
          branches: 90,
          functions: 90,
          lines: 90,
        },
      },
    },
  },
});
