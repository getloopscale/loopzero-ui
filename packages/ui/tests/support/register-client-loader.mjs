import { register } from "node:module";

// The last one registered runs first.
register("./bundler-like-loader.mjs", import.meta.url);
register("react-server-dom-webpack/node-loader", import.meta.url);
