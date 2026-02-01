/**
 * Cell range validation utilities for spreadsheet operations.
 * Supports Excel/Google Sheets A1 notation formats.
 */

/**
 * Validates whether a string is a valid Excel/spreadsheet cell range notation.
 * Supports various formats:
 * - Single cell: A1, Z99, AA100
 * - Cell range: A1:B2, A1:Z99
 * - Column range: A:C, AA:ZZ
 * - Row range: 1:10, 1:999
 * - Mixed ranges: A1:B (cell to column), A:1 (column to row), 1:A1 (row to cell)
 *
 * @param input - The string to validate
 * @returns true if the input is a valid cell range notation, false otherwise
 */
export function isValidCellRange(input: string): boolean {
  if (!input || typeof input !== "string") return false;

  const normalized = input.replace(/\s/g, "");

  // Cell or cell-to-cell range: "A1" or "A1:B2"
  const cellOrCellRange = /^[A-Z]+\d+(:[A-Z]+\d+)?$/;

  // Column-to-column range: "A:C"
  const columnRange = /^[A-Z]+:[A-Z]+$/;

  // Row-to-row range: "1:10"
  const rowRange = /^\d+:\d+$/;

  // Cell-to-column range: "A1:B"
  const cellToColumnRange = /^[A-Z]+\d+:[A-Z]+$/;

  // Column-to-row range: "A:1"
  const columnToRowRange = /^[A-Z]+:\d+$/;

  // Row-to-cell range: "1:A1"
  const rowToCellRange = /^\d+:[A-Z]+\d+$/;

  return (
    cellOrCellRange.test(normalized) ||
    columnRange.test(normalized) ||
    rowRange.test(normalized) ||
    cellToColumnRange.test(normalized) ||
    columnToRowRange.test(normalized) ||
    rowToCellRange.test(normalized)
  );
}

/**
 * Parses an A1 notation cell reference into column letters and row number.
 * @param cell - A1 notation cell reference (e.g., "A1", "AA100")
 * @returns Object with column (letters) and row (number) or null if invalid
 */
export function parseCellReference(
  cell: string,
): { column: string; row: number } | null {
  const match = cell.match(/^([A-Z]+)(\d+)$/);
  if (!match) return null;
  return {
    column: match[1],
    row: Number.parseInt(match[2], 10),
  };
}

/**
 * Converts a column letter(s) to a 1-based column number.
 * @param column - Column letters (e.g., "A", "Z", "AA")
 * @returns 1-based column number (A=1, Z=26, AA=27)
 */
export function columnLetterToNumber(column: string): number {
  let result = 0;
  for (let i = 0; i < column.length; i++) {
    result = result * 26 + (column.charCodeAt(i) - 64);
  }
  return result;
}

/**
 * Converts a 1-based column number to column letter(s).
 * @param num - 1-based column number (1=A, 26=Z, 27=AA)
 * @returns Column letters
 */
export function columnNumberToLetter(num: number): string {
  let result = "";
  while (num > 0) {
    const remainder = (num - 1) % 26;
    result = String.fromCharCode(65 + remainder) + result;
    num = Math.floor((num - 1) / 26);
  }
  return result;
}
