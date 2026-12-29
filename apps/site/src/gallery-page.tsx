import { Input } from "@kit/components/primitives/input/index.js";
import { useEffect, useState } from "react";
import { ComponentCards } from "./component-cards";
import { catalog, search } from "./stories";
import { PAGE_TITLE, QUIET_LINK, SECTION_TITLE } from "./styles";

const PARAMETER = "q";
const anchor = (subject: string) => subject.toLowerCase().replaceAll(" ", "-");

/** Every component as a picture, under its subject. */
export function GalleryPage() {
  const [text, setText] = useState("");

  // The page is built without a search, and the address may carry one.
  useEffect(() => {
    setText(new URLSearchParams(window.location.search).get(PARAMETER) ?? "");
  }, []);

  const type = (next: string) => {
    setText(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set(PARAMETER, next);
    else url.searchParams.delete(PARAMETER);
    window.history.replaceState(null, "", url);
  };

  const found = search(text);
  const subjects = [...new Set(found.map((item) => item.subject))];

  return (
    <div className="pt-10 pb-[72px]">
      <h1 className={PAGE_TITLE}>Components</h1>
      <p className="text-body-lg text-muted-foreground mt-3 max-w-prose">
        Open one to try it, read its code and add it to your project.
      </p>
      <Input
        type="search"
        aria-label="Search components"
        placeholder={`Search ${catalog.length} components`}
        value={text}
        onChange={(event) => type(event.target.value)}
        className="mt-8 max-w-md"
      />
      <nav aria-label="Subjects" className="text-body-md mt-5 flex flex-wrap gap-x-5 gap-y-2">
        {subjects.map((subject) => (
          <a key={subject} href={`#${anchor(subject)}`} className={QUIET_LINK}>
            {subject}
          </a>
        ))}
      </nav>
      <p role="status" className="text-body-lg">
        {found.length === 0 ? (
          <span className="block py-14">No component matches. Try a shorter word.</span>
        ) : null}
      </p>
      {subjects.map((subject) => (
        <section
          key={subject}
          id={anchor(subject)}
          aria-labelledby={`${anchor(subject)}-title`}
          className="scroll-mt-14 pt-14"
        >
          <h2 id={`${anchor(subject)}-title`} className={SECTION_TITLE}>
            {subject}
          </h2>
          <ComponentCards
            items={found.filter((item) => item.subject === subject)}
            className="mt-6"
          />
        </section>
      ))}
    </div>
  );
}
