import type { ReactNode } from "react";
import { ComponentPage } from "./component-page";
import { GalleryPage } from "./gallery-page";
import { Home } from "./home";
import { catalog } from "./stories";

export interface Page {
  path: string;
  title: string;
  description: string;
  content: ReactNode;
}

const HOME: Page = {
  path: "/",
  title: "LoopZero UI: React components for AI agent interfaces",
  description:
    "Chat, tool calls, approvals, diffs and bots for any React 18 or 19 app. Try every component in the browser and copy its code.",
  content: <Home />,
};

/** Every page of the site. The build writes one HTML file for each. */
export const pages: Page[] = [
  HOME,
  {
    path: "/components/",
    title: "Components, LoopZero UI",
    description: `${catalog.length} React components for AI agent interfaces, from chat and tool calls to bots and forms. Try each one and copy its code.`,
    content: <GalleryPage />,
  },
  ...catalog.map((item) => ({
    path: item.page,
    title: `${item.title}, LoopZero UI`,
    description: `${item.description} Try it, read its code and add it to your React app.`,
    content: <ComponentPage item={item} />,
  })),
];

/** The page at an address, with or without the slash at the end. */
export const pageAt = (path: string): Page =>
  pages.find((page) => page.path === path || page.path === `${path}/`) ?? HOME;
