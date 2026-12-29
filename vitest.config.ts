import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      { test: { name: "unit", include: ["tests/unit/**/*.test.ts"] } },
      {
        plugins: [
          cloudflareTest(async () => ({
            main: "./src/worker/index.ts",
            // Explicit bindings: local secrets in .dev.vars never reach the tests.
            miniflare: {
              compatibilityDate: "2026-12-29",
              d1Databases: ["DB"],
              r2Buckets: ["PHOTOS"],
              bindings: {
                OWNER_PASSPHRASE: "test-passphrase-test-passphrase-1",
                SESSION_SECRET: "test-session-secret-test-secret-1",
                SHARE_TOKEN: "test-share-token-test-share-token",
                TEST_MIGRATIONS: await readD1Migrations("migrations"),
              },
            },
          })),
        ],
        test: {
          name: "api",
          include: ["tests/api/**/*.test.ts"],
          setupFiles: ["tests/api/setup.ts"],
        },
      },
    ],
  },
});
