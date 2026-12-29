import { cn } from "@kit/lib/cn.js";
import type { CatalogItem } from "./stories";

/** The build takes these pictures from the first example of each component. */
const picture = (name: string, mode: "light" | "dark") => `/thumbnails/${name}-${mode}.webp`;

/** Components as pictures. Each card opens the component's page. */
export function ComponentCards({ items, className }: { items: CatalogItem[]; className?: string }) {
  return (
    <ul className={cn("grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3 lg:gap-x-6", className)}>
      {items.map((item) => (
        <li key={item.name} className="min-w-0">
          <a
            href={item.page}
            className="group focus-visible:ring-ring focus-visible:ring-offset-background block rounded-xl focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:outline-none"
          >
            <span className="border-border group-hover:border-muted-foreground block aspect-[8/5] overflow-hidden rounded-xl border transition-colors">
              <img
                src={picture(item.name, "light")}
                alt=""
                loading="lazy"
                width={480}
                height={300}
                className="h-full w-full object-cover dark:hidden"
              />
              <img
                src={picture(item.name, "dark")}
                alt=""
                loading="lazy"
                width={480}
                height={300}
                className="hidden h-full w-full object-cover dark:block"
              />
            </span>
            <span className="text-body-md mt-3 block truncate font-semibold">{item.title}</span>
          </a>
          <p className="text-body-md text-muted-foreground mt-1 line-clamp-2 max-sm:hidden">
            {item.description}
          </p>
        </li>
      ))}
    </ul>
  );
}
