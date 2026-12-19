import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  accountId: "6134c115f7311412314b35f3ccf76166",
  worker: {
    name: "tchat",
    entrypoint: "./worker-entry.js",
    compatibilityDate: "2026-12-11",
    assets: {
      directory: "./public",
    },
    env: {
      ASSETS: bindings.assets({
        directory: "./public",
      }),
      TCHAT_KV: bindings.kv({
        id: "33311b364d7d4f0fbb4c4b782e340e3a",
      }),
      DB: bindings.d1({
        id: "516553f9-c7eb-461e-a684-fa569dd40cca",
      }),
    },
  },
});
