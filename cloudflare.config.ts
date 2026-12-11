import { defineConfig } from "cf/config";

export default defineConfig({
  name: "tchat",
  accountId: "6134c115f7311412314b35f3ccf76166",
  main: "worker-entry.js",
  compatibilityDate: "2026-12-11",
  assets: {
    directory: "./public",
    binding: "ASSETS",
  },
  kvNamespaces: [
    {
      binding: "TCHAT_KV",
      id: "33311b364d7d4f0fbb4c4b782e340e3a",
    },
  ],
  d1Databases: [
    {
      binding: "DB",
      databaseName: "tchat-db",
      databaseId: "516553f9-c7eb-461e-a684-fa569dd40cca",
    },
  ],
});
