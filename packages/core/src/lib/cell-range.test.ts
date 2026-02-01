import { describe, expect, it } from "vitest";
import {
  columnLetterToNumber,
  columnNumberToLetter,
  isValidCellRange,
  parseCellReference,
} from "./cell-range";

describe("isValidCellRange", () => {
  describe("single cell references", () => {
    it("should accept simple cell references", () => {
      expect(isValidCellRange("A1")).toBe(true);
      expect(isValidCellRange("B2")).toBe(true);
      expect(isValidCellRange("Z99")).toBe(true);
    });

    it("should accept multi-letter column references", () => {
      expect(isValidCellRange("AA1")).toBe(true);
      expect(isValidCellRange("AB100")).toBe(true);
      expect(isValidCellRange("XFD1048576")).toBe(true); // Excel max
    });

    it("should accept large row numbers", () => {
      expect(isValidCellRange("A1000000")).toBe(true);
      expect(isValidCellRange("ZZ999999")).toBe(true);
    });
  });

  describe("cell-to-cell ranges", () => {
    it("should accept standard cell ranges", () => {
      expect(isValidCellRange("A1:B2")).toBe(true);
      expect(isValidCellRange("A1:Z99")).toBe(true);
      expect(isValidCellRange("B5:D10")).toBe(true);
    });

    it("should accept ranges with multi-letter columns", () => {
      expect(isValidCellRange("AA1:AB10")).toBe(true);
      expect(isValidCellRange("A1:ZZ100")).toBe(true);
    });

    it("should accept ranges spanning large areas", () => {
      expect(isValidCellRange("A1:XFD1048576")).toBe(true);
    });
  });

  describe("column ranges", () => {
    it("should accept single column range notation", () => {
      expect(isValidCellRange("A:A")).toBe(true);
      expect(isValidCellRange("B:B")).toBe(true);
    });

    it("should accept multi-column ranges", () => {
      expect(isValidCellRange("A:C")).toBe(true);
      expect(isValidCellRange("A:Z")).toBe(true);
      expect(isValidCellRange("AA:ZZ")).toBe(true);
    });
  });

  describe("row ranges", () => {
    it("should accept single row range notation", () => {
      expect(isValidCellRange("1:1")).toBe(true);
      expect(isValidCellRange("5:5")).toBe(true);
    });

    it("should accept multi-row ranges", () => {
      expect(isValidCellRange("1:10")).toBe(true);
      expect(isValidCellRange("1:999")).toBe(true);
      expect(isValidCellRange("100:500")).toBe(true);
    });
  });

  describe("mixed range formats", () => {
    it("should accept cell-to-column ranges (A1:B)", () => {
      expect(isValidCellRange("A1:B")).toBe(true);
      expect(isValidCellRange("C5:D")).toBe(true);
      expect(isValidCellRange("AA10:AB")).toBe(true);
    });

    it("should accept column-to-row ranges (A:1)", () => {
      expect(isValidCellRange("A:1")).toBe(true);
      expect(isValidCellRange("C:10")).toBe(true);
      expect(isValidCellRange("AA:100")).toBe(true);
    });

    it("should accept row-to-cell ranges (1:A1)", () => {
      expect(isValidCellRange("1:A1")).toBe(true);
      expect(isValidCellRange("5:B10")).toBe(true);
      expect(isValidCellRange("100:AA50")).toBe(true);
    });
  });

  describe("whitespace handling", () => {
    it("should ignore whitespace in ranges", () => {
      expect(isValidCellRange(" A1 ")).toBe(true);
      expect(isValidCellRange("A1 : B2")).toBe(true);
      expect(isValidCellRange(" A : C ")).toBe(true);
    });
  });

  describe("invalid inputs", () => {
    it("should reject empty or null inputs", () => {
      expect(isValidCellRange("")).toBe(false);
      expect(isValidCellRange(null as unknown as string)).toBe(false);
      expect(isValidCellRange(undefined as unknown as string)).toBe(false);
    });

    it("should reject non-string inputs", () => {
      expect(isValidCellRange(123 as unknown as string)).toBe(false);
      expect(isValidCellRange({} as unknown as string)).toBe(false);
      expect(isValidCellRange([] as unknown as string)).toBe(false);
    });

    it("should reject lowercase letters", () => {
      expect(isValidCellRange("a1")).toBe(false);
      expect(isValidCellRange("a1:b2")).toBe(false);
      expect(isValidCellRange("a:c")).toBe(false);
    });

    it("should reject invalid formats", () => {
      expect(isValidCellRange("1A")).toBe(false); // Row before column
      expect(isValidCellRange("A")).toBe(false); // Column only, no row
      expect(isValidCellRange("1")).toBe(false); // Row only, no column
      expect(isValidCellRange("A1:")).toBe(false); // Incomplete range
      expect(isValidCellRange(":B2")).toBe(false); // Incomplete range
      expect(isValidCellRange("A1:B2:C3")).toBe(false); // Too many colons
    });

    it("should reject special characters", () => {
      expect(isValidCellRange("A1!B2")).toBe(false);
      expect(isValidCellRange("Sheet1!A1")).toBe(false);
      expect(isValidCellRange("A1$")).toBe(false);
      expect(isValidCellRange("$A$1")).toBe(false); // Absolute references not supported
    });

    // Note: The current implementation accepts A0 as it only validates format, not semantics.
    // Excel/Sheets rows start at 1, but enforcing this is left to the spreadsheet service.
    it("should accept zero row numbers (format validation only)", () => {
      expect(isValidCellRange("A0")).toBe(true);
      expect(isValidCellRange("A0:B0")).toBe(true);
    });

    it("should reject malformed ranges", () => {
      expect(isValidCellRange("A1B2")).toBe(false); // Missing colon
      expect(isValidCellRange("::")).toBe(false);
      expect(isValidCellRange("A:B:C")).toBe(false);
    });
  });
});

describe("parseCellReference", () => {
  it("should parse simple cell references", () => {
    expect(parseCellReference("A1")).toEqual({ column: "A", row: 1 });
    expect(parseCellReference("B2")).toEqual({ column: "B", row: 2 });
    expect(parseCellReference("Z99")).toEqual({ column: "Z", row: 99 });
  });

  it("should parse multi-letter column references", () => {
    expect(parseCellReference("AA1")).toEqual({ column: "AA", row: 1 });
    expect(parseCellReference("AB100")).toEqual({ column: "AB", row: 100 });
    expect(parseCellReference("XFD1048576")).toEqual({
      column: "XFD",
      row: 1048576,
    });
  });

  it("should return null for invalid references", () => {
    expect(parseCellReference("")).toBe(null);
    expect(parseCellReference("A")).toBe(null);
    expect(parseCellReference("1")).toBe(null);
    expect(parseCellReference("1A")).toBe(null);
    expect(parseCellReference("A1:B2")).toBe(null);
    expect(parseCellReference("a1")).toBe(null); // lowercase
  });
});

describe("columnLetterToNumber", () => {
  it("should convert single letters correctly", () => {
    expect(columnLetterToNumber("A")).toBe(1);
    expect(columnLetterToNumber("B")).toBe(2);
    expect(columnLetterToNumber("Z")).toBe(26);
  });

  it("should convert double letters correctly", () => {
    expect(columnLetterToNumber("AA")).toBe(27);
    expect(columnLetterToNumber("AB")).toBe(28);
    expect(columnLetterToNumber("AZ")).toBe(52);
    expect(columnLetterToNumber("BA")).toBe(53);
    expect(columnLetterToNumber("ZZ")).toBe(702);
  });

  it("should convert triple letters correctly", () => {
    expect(columnLetterToNumber("AAA")).toBe(703);
    expect(columnLetterToNumber("XFD")).toBe(16384); // Excel max column
  });
});

describe("columnNumberToLetter", () => {
  it("should convert single digit columns correctly", () => {
    expect(columnNumberToLetter(1)).toBe("A");
    expect(columnNumberToLetter(2)).toBe("B");
    expect(columnNumberToLetter(26)).toBe("Z");
  });

  it("should convert double digit columns correctly", () => {
    expect(columnNumberToLetter(27)).toBe("AA");
    expect(columnNumberToLetter(28)).toBe("AB");
    expect(columnNumberToLetter(52)).toBe("AZ");
    expect(columnNumberToLetter(53)).toBe("BA");
    expect(columnNumberToLetter(702)).toBe("ZZ");
  });

  it("should convert triple digit columns correctly", () => {
    expect(columnNumberToLetter(703)).toBe("AAA");
    expect(columnNumberToLetter(16384)).toBe("XFD"); // Excel max column
  });

  it("should be inverse of columnLetterToNumber", () => {
    const testCases = ["A", "Z", "AA", "AZ", "BA", "ZZ", "AAA", "XFD"];
    for (const letters of testCases) {
      const num = columnLetterToNumber(letters);
      expect(columnNumberToLetter(num)).toBe(letters);
    }
  });
});
