/**
 * Pure helper: compute the visible page-range with ellipses.
 * Exported for unit testing — most pagination bugs live here.
 */
export function computePageRange(
  currentPage: number,
  totalPages: number,
  siblingCount = 1,
): Array<number | "ellipsis-start" | "ellipsis-end"> {
  if (totalPages <= 1) return [];

  // Always keep first + last + siblings around current.
  // Total "core" buttons: 1 + (siblingCount * 2 + 1) + 1 = siblingCount * 2 + 3.
  // Plus possibly 2 ellipsis placeholders → max visible = siblingCount * 2 + 5.
  const totalNumbers = siblingCount * 2 + 3;
  const totalWithEdges = totalNumbers + 2;

  if (totalPages <= totalWithEdges) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSibling = Math.max(currentPage - siblingCount, 1);
  const rightSibling = Math.min(currentPage + siblingCount, totalPages);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftRangeEnd = 1 + (siblingCount * 2 + 2);
    const leftRange = Array.from({ length: leftRangeEnd }, (_, i) => i + 1);
    return [...leftRange, "ellipsis-end", totalPages];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightStart = totalPages - (siblingCount * 2 + 2);
    const rightRange = Array.from(
      { length: totalPages - rightStart + 1 },
      (_, i) => rightStart + i,
    );
    return [1, "ellipsis-start", ...rightRange];
  }

  // Both sides need ellipsis.
  const middleRange = Array.from(
    { length: rightSibling - leftSibling + 1 },
    (_, i) => leftSibling + i,
  );
  return [1, "ellipsis-start", ...middleRange, "ellipsis-end", totalPages];
}
