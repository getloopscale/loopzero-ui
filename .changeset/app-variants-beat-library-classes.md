---
"loopzero-ui": patch
---

An app's responsive variant now applies over a base class the library ships (#1). `<Button className="md:hidden">` hides the button from 768px, and `hidden lg:flex` shows the element from 1024px. `dist/components.css` keeps its base utilities in `@layer components` and its variants in `@layer utilities`, so the app's utilities sit between the two, as they would in a single Tailwind build. The library's own variants, such as `md:flex` on an element that also has `hidden`, still win over the app's base classes.
