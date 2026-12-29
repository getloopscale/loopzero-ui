import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./app";
import { catalog } from "./stories";

const parts = JSON.parse(document.getElementById("component-props")?.textContent ?? "[]");
const app = <App path={window.location.pathname} parts={parts} />;
const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element");

// The build writes the page into its HTML file; the development server leaves it empty.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);

// Components used to open on the home page, and links to them are still around.
const name = new URLSearchParams(window.location.search).get("component");
const linked = catalog.find((item) => item.name === name);
if (linked && window.location.pathname === "/") window.location.replace(linked.page);
