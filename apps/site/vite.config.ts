import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import type { Plugin, UserConfig } from "vite";
import { propsInDevelopment } from "./plugins/component-props.ts";
import { staticPages } from "./plugins/static-pages.ts";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const HOME = path("index.html");
const KIT = path("../../packages/ui");
// The site's own files stay out: the two entries in one file would both run on both pages.
const KIT_AND_LIBRARIES = /\/(node_modules|packages\/ui)\//;

const shared: UserConfig = {
  resolve: {
    dedupe: ["react", "react-dom"],
    // The site shows the components of this commit, so it reads the source and never a stale build.
    alias: [
      { find: "@kit", replacement: path("../../packages/ui/src") },
      { find: "~", replacement: path("../../packages/ui/src") },
      { find: "@registry", replacement: path("../../packages/ui/registry") },
    ],
  },
};

/** Serves the registry beside the site, so `shadcn add` works from the same address. */
function registry(): Plugin {
  const folder = path("../../packages/ui/registry/r/");
  return {
    name: "copy-registry",
    apply: "build",
    generateBundle() {
      for (const file of readdirSync(folder)) {
        this.emitFile({
          type: "asset",
          fileName: `r/${file}`,
          source: readFileSync(folder + file),
        });
      }
    },
  };
}

export default {
  ...shared,
  plugins: [react(), registry(), propsInDevelopment(KIT), staticPages(shared, KIT)],
  server: { fs: { allow: [path("../..")] } },
  build: {
    rollupOptions: {
      input: [HOME, path("preview.html")],
      // Without a group, each module that a demo shares with the home page becomes a file of its own,
      // and on a slow connection a hundred small downloads hold back the stylesheet.
      output: {
        codeSplitting: {
          groups: [{ name: "shared", tags: ["$initial"], test: KIT_AND_LIBRARIES }],
        },
      },
    },
  },
} satisfies UserConfig;
