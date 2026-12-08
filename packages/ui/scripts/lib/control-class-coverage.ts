/**
 * Does the precompiled stylesheet cover the design-system control classes the components render?
 *
 * A class like `w-[var(--loopscale-control-h,2rem)]` inlines a default value, and the rule
 * Tailwind emits matches that whole string. A component that renders the class with no rule
 * behind it draws an unsized control: the icon Button with no width or height was this bug.
 * `scripts/build-precompiled-css.ts` runs this over the compiled JS of the package and fails the
 * build on any class left without a rule.
 *
 * Scope: only classes of the form `<utility>-[var(--loopscale-…)]`, the ones that carry a
 * design-system default in the name. A sweep of every arbitrary-value class would flag strings
 * Tailwind never emits, such as a `cva` key that only looks like a utility.
 */

/** `w-[var(--loopscale-control-h,2.25rem)]` and friends, as they appear in compiled JS. */
const CONTROL_CLASS = /[a-z-]+-\[var\(--loopscale-[^\]]*\)\]/g;

/** Every distinct design-system control class present in the given compiled sources. */
export function extractControlClasses(sources: readonly string[]): string[] {
  const found = new Set<string>();
  for (const source of sources) {
    for (const match of source.matchAll(CONTROL_CLASS)) found.add(match[0]);
  }
  return [...found].sort();
}

/**
 * The control classes in the sources that the stylesheet has no rule for.
 *
 * Compares against the CSS with its selector escapes removed, so
 * `.w-\[var\(--loopscale-control-h\,2\.25rem\)\]` matches the class as written in the source.
 */
export function findUncoveredControlClasses(sources: readonly string[], css: string): string[] {
  const unescaped = css.replace(/\\/g, "");
  return extractControlClasses(sources).filter((cls) => !unescaped.includes(`.${cls}`));
}
