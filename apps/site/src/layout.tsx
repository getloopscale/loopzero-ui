import { ThemeSwitcher } from "@kit/themes/theme-switcher.js";
import type { ReactNode } from "react";
import { PhoneMenu } from "./phone-menu";
import { QUIET_LINK } from "./styles";

export const DOCS = "https://docs.getloopscale.com/loopzero/ui/getting-started/";
export const THEMING_DOCS = "https://docs.getloopscale.com/loopzero/ui/theming/";
const GITHUB = "https://github.com/getloopscale/loopzero-ui";
const PAGE = "mx-auto w-full max-w-[1280px] px-4 sm:px-6";

const LINKS = [
  { label: "Components", href: "/components/" },
  { label: "Screens", href: "/#screens" },
  { label: "Themes", href: "/#themes" },
  { label: "Docs", href: DOCS },
  { label: "GitHub", href: GITHUB },
];

/** The LoopScale mark from the brand folder. Only its dot takes the brand color. */
function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="size-6 shrink-0" aria-hidden="true">
      <circle cx="12" cy="18" r="2.6" className="fill-[#688508] dark:fill-[#C4E34F]" />
      <path
        d="M20,18 A8,8 0 0 1 4,18 A12,12 0 0 1 28,18"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
      />
    </svg>
  );
}

/** The header and footer of every page. */
export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-border bg-background sticky top-0 z-40 border-b">
        <div className={`${PAGE} flex h-14 items-center gap-2 md:gap-8`}>
          <PhoneMenu links={LINKS} className="-ml-2 md:hidden" />
          <a
            href="/"
            className="text-body-md flex items-center gap-2 font-semibold whitespace-nowrap"
          >
            <Mark />
            LoopZero UI
          </a>
          <nav aria-label="Main" className="text-body-md hidden gap-6 md:flex">
            {LINKS.map((link) => (
              <a key={link.label} href={link.href} className={QUIET_LINK}>
                {link.label}
              </a>
            ))}
          </nav>
          <ThemeSwitcher className="ml-auto" />
        </div>
      </header>

      <main className={PAGE}>{children}</main>

      <footer className="border-border border-t">
        <div className={`${PAGE} text-body-md flex flex-wrap gap-x-6 gap-y-3 py-8`}>
          <a href="https://www.getloopscale.com/" className={QUIET_LINK}>
            LoopScale
          </a>
          <a href={DOCS} className={QUIET_LINK}>
            Docs
          </a>
          <a href={GITHUB} className={QUIET_LINK}>
            GitHub
          </a>
          <a href="https://www.npmjs.com/package/loopzero-ui" className={QUIET_LINK}>
            npm
          </a>
          <span className="text-muted-foreground sm:ml-auto">Apache-2.0</span>
        </div>
      </footer>
    </>
  );
}
