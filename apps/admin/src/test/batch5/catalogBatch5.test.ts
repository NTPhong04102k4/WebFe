import { describe, expect, it } from "vitest";
import { ACCESSORY_SORT_OPTIONS } from "../../pages/admin/Accessories/data";

describe("Catalog helpers (Batch 5)", () => {
  it("contains no arrow/symbol characters in accessory sort option labels", () => {
    for (const opt of ACCESSORY_SORT_OPTIONS) {
      expect(opt.label).not.toMatch(/[→←✓✗⚠★]/);
    }
    expect(ACCESSORY_SORT_OPTIONS.length).toBeGreaterThanOrEqual(5);
  });
});
