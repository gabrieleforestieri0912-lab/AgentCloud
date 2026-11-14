export type ChangedLine = {
  kind: "added" | "removed";
  lineNumber: number;
  text: string;
};

const MAX_LCS_CELLS = 1_000_000;

function splitLines(content: string): string[] {
  const normalized = content.replace(/\r\n/g, "\n").replace(/\n$/, "");
  return normalized ? normalized.split("\n") : [];
}

/**
 * Produces a line-level diff. For very large, heavily changed files, the
 * unmatched middle section is reported as one replacement rather than
 * allocating an unbounded LCS matrix.
 */
export function diffLines(before: string, after: string): ChangedLine[] {
  const oldLines = splitLines(before);
  const newLines = splitLines(after);
  let prefix = 0;

  while (
    prefix < oldLines.length &&
    prefix < newLines.length &&
    oldLines[prefix] === newLines[prefix]
  ) {
    prefix++;
  }

  let suffix = 0;
  while (
    suffix < oldLines.length - prefix &&
    suffix < newLines.length - prefix &&
    oldLines[oldLines.length - 1 - suffix] ===
      newLines[newLines.length - 1 - suffix]
  ) {
    suffix++;
  }

  const oldMiddle = oldLines.slice(prefix, oldLines.length - suffix);
  const newMiddle = newLines.slice(prefix, newLines.length - suffix);
  const oldLength = oldMiddle.length;
  const newLength = newMiddle.length;
  const changes: ChangedLine[] = [];

  if (oldLength * newLength > MAX_LCS_CELLS) {
    oldMiddle.forEach((text, index) =>
      changes.push({ kind: "removed", lineNumber: prefix + index + 1, text }),
    );
    newMiddle.forEach((text, index) =>
      changes.push({ kind: "added", lineNumber: prefix + index + 1, text }),
    );
    return changes;
  }

  const columns = newLength + 1;
  const lcs = new Uint32Array((oldLength + 1) * columns);

  for (let oldIndex = oldLength - 1; oldIndex >= 0; oldIndex--) {
    for (let newIndex = newLength - 1; newIndex >= 0; newIndex--) {
      const cell = oldIndex * columns + newIndex;
      lcs[cell] =
        oldMiddle[oldIndex] === newMiddle[newIndex]
          ? lcs[(oldIndex + 1) * columns + newIndex + 1] + 1
          : Math.max(
              lcs[(oldIndex + 1) * columns + newIndex],
              lcs[oldIndex * columns + newIndex + 1],
            );
    }
  }

  let oldIndex = 0;
  let newIndex = 0;
  while (oldIndex < oldLength && newIndex < newLength) {
    if (oldMiddle[oldIndex] === newMiddle[newIndex]) {
      oldIndex++;
      newIndex++;
    } else if (
      lcs[(oldIndex + 1) * columns + newIndex] >=
      lcs[oldIndex * columns + newIndex + 1]
    ) {
      changes.push({
        kind: "removed",
        lineNumber: prefix + oldIndex + 1,
        text: oldMiddle[oldIndex],
      });
      oldIndex++;
    } else {
      changes.push({
        kind: "added",
        lineNumber: prefix + newIndex + 1,
        text: newMiddle[newIndex],
      });
      newIndex++;
    }
  }

  while (oldIndex < oldLength) {
    changes.push({
      kind: "removed",
      lineNumber: prefix + oldIndex + 1,
      text: oldMiddle[oldIndex],
    });
    oldIndex++;
  }
  while (newIndex < newLength) {
    changes.push({
      kind: "added",
      lineNumber: prefix + newIndex + 1,
      text: newMiddle[newIndex],
    });
    newIndex++;
  }

  return changes;
}
