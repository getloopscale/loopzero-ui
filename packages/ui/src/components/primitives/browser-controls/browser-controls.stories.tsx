import type { Story } from "@ladle/react";
import { useState } from "react";
import { BrowserControls } from "./browser-controls.js";

export default { title: "Primitives / Code / BrowserControls" };

export const Default: Story = () => {
  const [url, setUrl] = useState("http://localhost:5173/");
  return (
    <div className="bg-card max-w-3xl overflow-hidden rounded-xl border">
      <BrowserControls
        url={url}
        onUrlChange={setUrl}
        onBack={() => undefined}
        onForward={() => undefined}
        onReload={() => undefined}
      />
      <div className="bg-muted/30 text-muted-foreground grid h-48 place-items-center font-mono">
        [preview iframe slot]
      </div>
    </div>
  );
};

/** Nothing to go back to, a fixed address, and a reload that fails when it is pressed. */
export const Limited: Story = () => (
  <div className="bg-card max-w-3xl overflow-hidden rounded-xl border">
    <BrowserControls
      url="http://localhost:5173/settings"
      onReload={() => Promise.reject(new Error("the dev server is not running"))}
    />
  </div>
);
