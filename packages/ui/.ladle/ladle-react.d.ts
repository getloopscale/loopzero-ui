// Types for the two names this package takes from `@ladle/react`. Ladle 5 publishes `.tsx`
// sources behind its declarations, and TypeScript 7 checks those sources and rejects them;
// `skipLibCheck` covers `.d.ts` files only. `tsconfig.json` maps the package to this file.
import type { FC, ReactNode } from "react";

export type Story<Props = object> = FC<Props> & {
  args?: Partial<Props>;
  argTypes?: Record<string, unknown>;
  decorators?: Array<(Component: FC<Props>, context: unknown) => ReactNode>;
  meta?: Record<string, unknown>;
  storyName?: string;
};

export interface GlobalProviderProps {
  children: ReactNode;
  globalState: {
    theme: "light" | "dark" | "auto";
    width: number;
    story: string;
    [key: string]: unknown;
  };
  dispatch: (action: { type: string; value: unknown }) => void;
  config: Record<string, unknown>;
}

export type GlobalProvider = FC<GlobalProviderProps>;
