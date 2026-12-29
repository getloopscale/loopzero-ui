import { Button } from "@kit/components/primitives/button/index.js";
import { Input } from "@kit/components/primitives/input/index.js";
import { TopNav } from "@kit/components/primitives/topnav/index.js";
import { cn } from "@kit/lib/cn.js";
import { CodeBlock } from "@kit/lib/markdown/code-block.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { CommandLine } from "./command-line";
import { exampleCode } from "./example-code";
import { PreviewFrame } from "./preview-frame";
import { Section } from "./section";
import {
  type CatalogItem,
  catalog,
  demoNames,
  loadDemos,
  loadSource,
  readableName,
} from "./stories";

const REGISTRY = "https://ui.getloopscale.com/r";
const PARAMETER = "component";
const FIRST = "approval-card";
const LINK =
  "focus-visible:ring-ring rounded-sm underline decoration-border underline-offset-4 hover:decoration-current focus-visible:ring-2 focus-visible:outline-none";
const VIEWS = [
  { value: "preview", label: "Preview" },
  { value: "code", label: "Code" },
];

export function ComponentsSection() {
  const [name, setName] = useState(FIRST);
  const item = catalog.find((entry) => entry.name === name) ?? catalog[0];

  // The built page starts at the first component, and the address may name another one.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get(PARAMETER);
    if (wanted) setName(wanted);
  }, []);

  const open = (next: string) => {
    setName(next);
    const url = new URL(window.location.href);
    url.searchParams.set(PARAMETER, next);
    url.hash = "components";
    window.history.replaceState(null, "", url);
  };

  return (
    <Section
      id="components"
      title="Components"
      description="Choose one to try it, read its code, then add it to your project."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <ComponentList chosen={item?.name} onChoose={open} />
        {item ? <ComponentDetail key={item.name} item={item} /> : null}
      </div>
    </Section>
  );
}

interface ComponentListProps {
  chosen: string | undefined;
  onChoose: (name: string) => void;
}

function ComponentList({ chosen, onChoose }: ComponentListProps) {
  const [search, setSearch] = useState("");
  const list = useRef<HTMLDivElement>(null);

  const found = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    return catalog.filter((entry) => {
      const text =
        `${entry.subject} ${entry.name} ${entry.title} ${entry.description}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }, [search]);

  const groups = [...new Set(found.map((entry) => entry.subject))].map((subject) => ({
    subject,
    entries: found.filter((entry) => entry.subject === subject),
  }));

  // Brings the chosen component into the list's view. The page itself stays put.
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>(`[data-name="${chosen}"]`);
    if (!box || !row) return;
    const top = row.offsetTop - box.scrollTop;
    if (top < row.offsetHeight || top + row.offsetHeight > box.clientHeight) {
      box.scrollTop = row.offsetTop - row.offsetHeight * 2;
    }
  }, [chosen]);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Input
        type="search"
        aria-label="Search components"
        placeholder={`Search ${catalog.length} components`}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <div ref={list} className="relative max-h-64 overflow-y-auto lg:max-h-[40rem]">
        {groups.map(({ subject, entries }) => (
          <section key={subject} aria-label={subject} className="pb-4">
            <h3 className="bg-background text-body-sm text-foreground sticky top-0 px-3 py-1.5 font-medium">
              {subject}
            </h3>
            <ul>
              {entries.map((entry) => (
                <li key={entry.name} data-name={entry.name}>
                  <button
                    type="button"
                    aria-current={entry.name === chosen ? "true" : undefined}
                    onClick={() => onChoose(entry.name)}
                    className={cn(
                      "text-body-md focus-visible:ring-ring w-full truncate rounded-md px-3 py-1.5 text-left focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
                      entry.name === chosen
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {entry.title}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p role="status" className="text-body-sm text-muted-foreground">
        {found.length === 0 ? "No component matches. Try a shorter word." : null}
      </p>
    </div>
  );
}

type Examples = { names: string[]; source: string } | "loading" | "failed";

function ComponentDetail({ item }: { item: CatalogItem }) {
  const [examples, setExamples] = useState<Examples>("loading");
  const [chosen, setChosen] = useState<string>();
  const [view, setView] = useState("preview");

  useEffect(() => {
    let current = true;
    Promise.all([loadDemos(item.path), loadSource(item.path)]).then(
      ([demos, source]) => current && setExamples({ names: demoNames(demos), source }),
      () => current && setExamples("failed"),
    );
    return () => {
      current = false;
    };
  }, [item]);

  const loaded = typeof examples === "object" ? examples : undefined;
  const example = chosen ?? loaded?.names[0];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div>
        <h3 className="text-title-lg font-semibold">{item.title}</h3>
        <p className="text-body-md text-muted-foreground mt-1">{item.description}</p>
        <p className="text-body-md mt-2 flex gap-4">
          {item.docs ? (
            <a href={item.docs} className={LINK}>
              Documentation<span className="sr-only"> of {item.title}</span>
            </a>
          ) : null}
          <a href={item.code} className={LINK}>
            Source on GitHub<span className="sr-only">, {item.title}</span>
          </a>
        </p>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <fieldset className="flex min-h-8 min-w-0 flex-1 flex-wrap gap-2">
          <legend className="sr-only">Example</legend>
          {loaded && loaded.names.length > 1
            ? loaded.names.map((option) => (
                <Button
                  key={option}
                  size="sm"
                  variant={option === example ? "secondary" : "ghost"}
                  aria-pressed={option === example}
                  onClick={() => setChosen(option)}
                >
                  {readableName(option)}
                </Button>
              ))
            : null}
        </fieldset>
        <TopNav.ModeSwitcher ariaLabel="Show" value={view} onChange={setView} options={VIEWS} />
      </div>
      {examples === "failed" ? (
        <p role="alert" className="border-border rounded-xl border p-6">
          This example did not load. Check your connection and reload the page.
        </p>
      ) : (
        // The preview stays mounted behind the code, so what was typed in it is still there.
        <div
          hidden={view !== "preview"}
          className="border-border min-h-[200px] overflow-hidden rounded-xl border"
        >
          {example ? (
            <PreviewFrame
              key={example}
              title={`${item.title}, ${readableName(example)}`}
              story={item.path}
              demo={example}
            />
          ) : null}
        </div>
      )}
      {loaded && example && view === "code" ? (
        <CodeBlock
          language="tsx"
          code={exampleCode(loaded.source, item.name, example)}
          className="my-0 [&_pre]:max-h-[32rem] [&_pre]:overflow-auto"
        />
      ) : null}
      <CommandLine
        name="Command to copy the source"
        command={`npx shadcn@latest add ${REGISTRY}/${item.name}.json`}
      />
    </div>
  );
}
