import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { createServer, type Plugin, type UserConfig } from "vite";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const HOME = path("index.html");
// The site's own files stay out: its two entries in one file would both run on both pages.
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

/** Writes the rendered home page into index.html when the site is built. */
function prerender(): Plugin {
  return {
    name: "prerender-home",
    apply: "build",
    transformIndexHtml: {
      order: "pre",
      async handler(html, { filename }) {
        if (filename !== HOME) return html;
        const server = await createServer({
          ...shared,
          configFile: false,
          root: path("."),
          plugins: [react()],
          appType: "custom",
          server: { middlewareMode: true, hmr: false, ws: false },
          optimizeDeps: { noDiscovery: true },
        });
        try {
          const { render } = await server.ssrLoadModule("/src/prerender.tsx");
          const { head, page } = render();
          return html
            .replace("</head>", () => `${head}</head>`)
            .replace('<div id="root"></div>', () => `<div id="root">${page}</div>`);
        } finally {
          await server.close();
        }
      },
    },
  };
}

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
  plugins: [react(), prerender(), registry()],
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
