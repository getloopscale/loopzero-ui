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
