import { Button } from "@kit/components/primitives/button/index.js";
import { TopNav } from "@kit/components/primitives/topnav/index.js";
import { CodeBlock } from "@kit/lib/markdown/code-block.js";
import { useEffect, useState } from "react";
import { CommandLine } from "./command-line";
import { ComponentCards } from "./component-cards";
import { exampleCode } from "./example-code";
import { PreviewFrame } from "./preview-frame";
import { PropsSection } from "./props-section";
import {
  type CatalogItem,
  catalog,
  demoNames,
  loadDemos,
  loadSource,
  readableName,
} from "./stories";
import { LINK, PAGE_TITLE, SECTION_TITLE } from "./styles";

const REGISTRY = "https://ui.getloopscale.com/r";
const VIEWS = [
  { value: "preview", label: "Preview" },
  { value: "code", label: "Code" },
];

type Examples = { names: string[]; source: string } | "loading" | "failed";

export function ComponentPage({ item }: { item: CatalogItem }) {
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
  const related = catalog.filter((entry) => entry.subject === item.subject && entry !== item);

  return (
    <div className="flex min-w-0 flex-col gap-4 pt-10 pb-[72px]">
      <div className="mb-2">
        <nav aria-label="Breadcrumb" className="text-body-md">
          <a href="/components/" className={LINK}>
            Components
          </a>
        </nav>
        <h1 className={PAGE_TITLE}>{item.title}</h1>
        <p className="text-body-lg text-muted-foreground mt-3 max-w-prose">{item.description}</p>
        <p className="text-body-md mt-4 flex gap-4">
          {item.docs ? (
            <a href={item.docs} className={LINK}>
              Documentation
            </a>
          ) : null}
          <a href={item.code} className={LINK}>
            Source on GitHub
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
      <PropsSection />
      {related.length > 0 ? (
        <section aria-labelledby="related" className="border-border mt-14 border-t pt-14">
          <h2 id="related" className={SECTION_TITLE}>
            More in {item.subject.toLowerCase()}
          </h2>
          <ComponentCards items={related} className="mt-8" />
        </section>
      ) : null}
    </div>
  );
}
