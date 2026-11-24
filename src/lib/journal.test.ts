import { describe, expect, it } from "vitest";

import { MAX_PDF_SIZE, validatePdf } from "./journal";

describe("journal PDF uploads", () => {
  it("accepts a PDF within the 25 MB limit", () => {
    expect(validatePdf({ name: "rs3-wiring.pdf", type: "application/pdf", size: 1024 })).toBeNull();
  });

  it("rejects non-PDF files", () => {
    expect(validatePdf({ name: "notes.txt", type: "text/plain", size: 1024 })).toBe("Choose a PDF file.");
  });

  it("rejects PDFs over 25 MB", () => {
    expect(validatePdf({ name: "huge.pdf", type: "application/pdf", size: MAX_PDF_SIZE + 1 })).toBe("PDFs must be smaller than 25 MB.");
  });
});
