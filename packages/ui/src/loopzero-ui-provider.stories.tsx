import type { Story } from "@ladle/react";
import { Button } from "./components/primitives/button/index.js";
import { LoopZeroUIProvider } from "./loopzero-ui-provider.js";

/**
 * Demonstrates the recommended primary entry point.
 *
 * `<LoopZeroUIProvider>` composes `<ThemeProvider>` + `<Toaster>` so consumer
 * apps only wrap the root once.
 */
export default {
  title: "Providers / LoopZeroUIProvider",
};

export const Default: Story = () => (
  <LoopZeroUIProvider>
    <div className="border-border bg-card text-card-foreground rounded-lg border p-6">
      <h2 className="font-display text-display-md mb-2">Primary entry point</h2>
      <p className="text-body-md text-muted-foreground mb-4">
        Wrap your app root with the LoopZeroUIProvider component. Theme and toasts are wired with
        sensible defaults (loopscale, dark mode, bottom-right toaster).
      </p>
      <Button>Provider stack ready</Button>
    </div>
  </LoopZeroUIProvider>
);

export const LightMode: Story = () => (
  <LoopZeroUIProvider theme={{ defaultMode: "light", storageKey: null }}>
    <div className="border-border bg-card text-card-foreground rounded-lg border p-6">
      <h2 className="font-display text-display-md mb-2">Light mode override</h2>
      <p className="text-body-md text-muted-foreground mb-4">
        Pass <code>defaultMode</code> via the <code>theme</code> prop to flip the initial mode
        without leaving the wrapper.
      </p>
      <Button>Light</Button>
    </div>
  </LoopZeroUIProvider>
);

export const CustomTheme: Story = () => (
  <LoopZeroUIProvider theme={{ defaultTheme: "classic-paper", storageKey: null }}>
    <div className="border-border bg-card text-card-foreground rounded-lg border p-6">
      <h2 className="font-display text-display-md mb-2">Classic paper</h2>
      <p className="text-body-md text-muted-foreground mb-4">
        Pick any registered theme by name via the <code>theme</code> prop.
      </p>
      <Button>Classic</Button>
    </div>
  </LoopZeroUIProvider>
);

export const TopLeftToaster: Story = () => (
  <LoopZeroUIProvider toaster={{ position: "top-left" }}>
    <div className="border-border bg-card text-card-foreground rounded-lg border p-6">
      <h2 className="font-display text-display-md mb-2">Custom toaster position</h2>
      <p className="text-body-md text-muted-foreground mb-4">
        Pass <code>position</code> via the <code>toaster</code> prop to move the toast viewport
        without touching the inner Toaster instance.
      </p>
      <Button>Toaster anchored top-left</Button>
    </div>
  </LoopZeroUIProvider>
);
