import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const manifest = require.resolve("lucide-react/package.json");
const icons = pathToFileURL(join(manifest, "..", require(manifest).module)).href;

/**
 * Node takes the CommonJS build of the icons, which calls `createContext` on load. A bundler, which
 * is what an app with Server Components has, takes the `module` one, where that file is a client one.
 */
export function resolve(specifier, context, next) {
  return specifier === "lucide-react"
    ? { url: icons, format: "module", shortCircuit: true }
    : next(specifier, context);
}

/**
 * React's loader reads a source only as a string, and Node hands over the bytes of the file. It
 * also looks for a relative source map as if it were a full URL, so that line goes away.
 */
export async function load(url, context, next) {
  const loaded = await next(url, context);
  if (loaded.format !== "module" || !loaded.source) return loaded;
  const source = Buffer.from(loaded.source).toString();
  return { ...loaded, source: source.replaceAll(/^\/\/# sourceMappingURL=.*$/gm, "") };
}
