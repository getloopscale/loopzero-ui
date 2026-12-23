export type DiffLineKind = "added" | "removed" | "unchanged" | "meta";

export interface DiffLine {
  kind: DiffLineKind;
  /** Original line number (left side); undefined for added lines. */
  oldNumber?: number;
  /** New line number (right side); undefined for removed lines. */
  newNumber?: number;
  content: string;
}

export interface DiffHunk {
  id: string;
  /**
   * Optional header (e.g. "@@ -42,7 +42,12 @@"). Caller usually formats this.
   */
  header?: string;
  lines: DiffLine[];
  /**
   * If true, the hunk is rendered as a collapsed "N unmodified lines" placeholder.
   */
  collapsed?: boolean;
}

/**
 * parseUnifiedDiffToHunks — turn a unified diff string into `DiffHunk[]`.
 *
 * `@@` starts a new hunk (kept as its `header`) and its `@@ -a,b +c,d @@` offsets seed the
 * old/new line numbers (`a` and `c`); `+`/`-` become added/removed lines with running numbers.
 * Before the first hunk header, git header lines (`diff --git`, `index`, mode/rename/similarity
 * lines, `---`, `+++`) become `meta` lines; `+++`/`---` stay `meta` inside a hunk. Everything
 * else is an unchanged context line. A trailing newline and `\ No newline at end of file` are
 * ignored. Input with no `@@` header numbers lines from 1.
 */
const HUNK_HEADER = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
const GIT_HEADER_PREFIXES = [
  "diff --git",
  "index ",
  "new file mode",
  "deleted file mode",
  "similarity",
  "rename ",
  "---",
  "+++",
];

export function parseUnifiedDiffToHunks(diff: string): DiffHunk[] {
  const hunks: DiffHunk[] = [];
  let current: DiffHunk | null = null;
  let seenHunk = false;
  let oldNumber = 1;
  let newNumber = 1;
  const ensureHunk = (): DiffHunk => {
    if (!current) {
      current = { id: String(hunks.length), lines: [] };
      hunks.push(current);
    }
    return current;
  };
  const rows = diff.split("\n");
  if (rows[rows.length - 1] === "") rows.pop();
  for (const line of rows) {
    if (line.startsWith("@@")) {
      seenHunk = true;
      current = { id: String(hunks.length), header: line, lines: [] };
      hunks.push(current);
      const m = HUNK_HEADER.exec(line);
      if (m) {
        oldNumber = Number(m[1]);
        newNumber = Number(m[2]);
      }
      continue;
    }
    if (line.startsWith("\\")) continue;
    if (
      line.startsWith("+++") ||
      line.startsWith("---") ||
      (!seenHunk && GIT_HEADER_PREFIXES.some((p) => line.startsWith(p)))
    ) {
      ensureHunk().lines.push({ kind: "meta", content: line });
      continue;
    }
    if (line.startsWith("+")) {
      ensureHunk().lines.push({ kind: "added", newNumber: newNumber++, content: line.slice(1) });
      continue;
    }
    if (line.startsWith("-")) {
      ensureHunk().lines.push({ kind: "removed", oldNumber: oldNumber++, content: line.slice(1) });
      continue;
    }
    ensureHunk().lines.push({
      kind: "unchanged",
      oldNumber: oldNumber++,
      newNumber: newNumber++,
      content: line.startsWith(" ") ? line.slice(1) : line,
    });
  }
  return hunks;
}
