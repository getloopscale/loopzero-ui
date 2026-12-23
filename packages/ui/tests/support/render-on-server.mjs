/**
 * Renders the element that a case of `server-components.test.ts` describes the way a React Server
 * Components server does, from the built package, and prints what goes to the browser.
 *
 * node --conditions=react-server --import ./register-client-loader.mjs render-on-server.mjs <case>
 */
import { createElement as h } from "react";
import { renderToPipeableStream } from "react-server-dom-webpack/server.node";
import { cases } from "./server-cases.mjs";

const manifest = new Proxy({}, { get: (_, id) => ({ id, chunks: [], name: "*", async: true }) });
const failures = [];
const stream = renderToPipeableStream(h(cases[process.argv[2]]), manifest, {
  onError: (error) => {
    failures.push(error);
  },
});
stream.pipe(process.stdout);
process.stdout.on("unpipe", () => {
  for (const { message } of failures) process.stderr.write(`${message}\n`);
  process.exitCode = failures.length > 0 ? 1 : 0;
});
