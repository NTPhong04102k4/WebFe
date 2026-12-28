import { describe, expect, it } from "vitest";

import { CANCEL_FOLLOWUP_OUTCOMES, CANCEL_FOLLOWUP_STAGE_LABELS } from "./cancelFollowup.api";

describe("QĐ-15/33 cancel follow-up labels", () => {
  it("offers the four approved call outcomes", () => {
    expect(CANCEL_FOLLOWUP_OUTCOMES.map((o) => o.value)).toEqual(["Rebooked", "NotBuying", "Unreachable", "Other"]);
  });

  it("labels an overdue follow-up in Vietnamese", () => {
    expect(CANCEL_FOLLOWUP_STAGE_LABELS.Overdue).toBe("Quá hạn chưa gọi");
  });
});
