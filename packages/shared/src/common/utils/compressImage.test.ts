import { describe, expect, it } from "vitest";
import { fitWithin, qualitySteps } from "./compressImage";

describe("fitWithin (QĐ-39: cạnh dài ≤ 1600 px)", () => {
  it("landscape lớn thu về 1600", () => expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 }));
  it("portrait lớn thu theo cạnh dài", () => expect(fitWithin(3000, 4000, 1600)).toEqual({ width: 1200, height: 1600 }));
  it("ảnh nhỏ giữ nguyên", () => expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 }));
});

describe("qualitySteps", () => {
  it("dừng ở chất lượng tối thiểu", () => expect(qualitySteps(0.6)).toEqual([0.82, 0.72, 0.62]));
});
