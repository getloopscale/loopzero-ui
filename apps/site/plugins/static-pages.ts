import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import { createServer, type Plugin, type UserConfig } from "vite";
import { takeThumbnails } from "./thumbnails.ts";

/** After the build, writes one HTML file per page, the sitemap and the pictures of the gallery. */
export function staticPages(shared: UserConfig): Plugin {
  let root = "";
  let out = "";
  return {
    name: "static-pages",
    apply: "build",
    configResolved(config) {
      root = config.root;
      out = join(config.root, config.build.outDir);
    },
    async closeBundle(error?: Error) {
      if (error) return;
      const server = await createServer({
        ...shared,
        configFile: false,
        root,
        plugins: [react()],
        appType: "custom",
        server: { middlewareMode: true, hmr: false, ws: false },
        optimizeDeps: { noDiscovery: true },
      });
      try {
        const { SITE, catalog, renderPages } = (await server.ssrLoadModule(
          "/src/prerender.tsx",
        )) as typeof import("../src/prerender");
        const template = await readFile(join(out, "index.html"), "utf8");
        const pages = renderPages();
        for (const { path, head, body } of pages) {
          await mkdir(join(out, path), { recursive: true });
          await writeFile(join(out, path, "index.html"), fill(template, head, body));
        }
        const addresses = pages.map(({ path }) => `  <url><loc>${SITE}${path}</loc></url>`);
        await writeFile(
          join(out, "sitemap.xml"),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses.join("\n")}\n</urlset>\n`,
        );
        await takeThumbnails(out, catalog);
      } finally {
        await server.close();
      }
    },
  };
}

function fill(template: string, head: string, body: string): string {
  const page = template
    .replace("<!--page-head-->", () => head)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  if (!page.includes(head) || !page.includes(body)) {
    throw new Error("index.html lost the place of the page's head or body");
  }
  return page;
}
