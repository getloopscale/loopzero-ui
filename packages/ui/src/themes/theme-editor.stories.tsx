import type { Story } from "@ladle/react";
import { builtinThemes } from "./index.js";
import { ThemeEditor } from "./theme-editor.js";
import { ThemeProvider } from "./theme-provider.js";

export default { title: "Themes / ThemeEditor" };

export const Default: Story = () => (
  <ThemeProvider themes={builtinThemes} storageKey={null}>
    <div className="max-w-2xl">
      <ThemeEditor onCommit={() => undefined} />
    </div>
  </ThemeProvider>
);

export const Dark: Story = () => (
  <ThemeProvider
    themes={builtinThemes}
    storageKey={null}
    defaultMode="dark"
    respectSystemMode={false}
  >
    <div className="max-w-2xl">
      <ThemeEditor onCommit={() => undefined} />
    </div>
  </ThemeProvider>
);

export const SaveFails: Story = () => (
  <ThemeProvider themes={builtinThemes} storageKey={null}>
    <div className="max-w-2xl">
      <ThemeEditor onCommit={() => Promise.reject(new Error("The server did not answer."))} />
    </div>
  </ThemeProvider>
);
