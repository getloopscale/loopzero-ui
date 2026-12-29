import { Table } from "@kit/components/primitives/table/index.js";
import { createContext, Fragment, useContext } from "react";
import type { ComponentPart } from "./stories";
import { SECTION_TITLE } from "./styles";

/** The props of the component on the page. The build writes them into the page's HTML file. */
export const PartsContext = createContext<ComponentPart[]>([]);

export function PropsSection() {
  const parts = useContext(PartsContext);
  if (parts.length === 0) return null;
  const plain = parts.filter(({ props }) => props.length === 0);
  return (
    <section aria-labelledby="props" className="mt-14">
      <h2 id="props" className={SECTION_TITLE}>
        Props
      </h2>
      {parts.map(({ name, props }) =>
        props.length === 0 ? null : (
          <Fragment key={name}>
            {parts.length > 1 ? (
              <h3 className="text-body-md mt-10 font-mono font-medium">{name}</h3>
            ) : null}
            <Table className="mt-4 table-fixed">
              <caption className="sr-only">Props of {name}</caption>
              <Table.Header>
                <Table.Row>
                  <Table.HeaderCell className="w-[38%] sm:w-[30%]">Prop</Table.HeaderCell>
                  <Table.HeaderCell>Type and description</Table.HeaderCell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {props.map((prop) => (
                  <Table.Row key={prop.name}>
                    <Table.Cell className="align-top">
                      <code className="break-words">{prop.name}</code>
                      {prop.required ? (
                        <span className="text-muted-foreground block">Required</span>
                      ) : null}
                    </Table.Cell>
                    <Table.Cell className="align-top whitespace-normal">
                      <code className="text-muted-foreground break-words">{prop.type}</code>
                      {prop.description ? (
                        <p className="mt-1 max-w-prose">
                          <WithCode text={prop.description} />
                        </p>
                      ) : null}
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </Fragment>
        ),
      )}
      {plain.length > 0 ? (
        <p className="text-muted-foreground mt-6 max-w-prose">
          <WithCode text={plainParts(plain.map(({ name }) => name))} />
        </p>
      ) : null}
    </section>
  );
}

const plainParts = (names: string[]) => {
  const list = new Intl.ListFormat("en").format(names.map((name) => `\`${name}\``));
  return names.length === 1
    ? `${list} has no props of its own. It takes the attributes of its HTML element.`
    : `${list} have no props of their own. They take the attributes of their HTML element.`;
};

/** Text with the parts between backticks set as code. */
function WithCode({ text }: { text: string }) {
  return text.split("`").map((piece, index) =>
    // biome-ignore lint/suspicious/noArrayIndexKey: the pieces of a fixed text never move
    index % 2 ? <code key={index}>{piece}</code> : piece,
  );
}
