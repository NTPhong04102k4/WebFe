import { describe, expect, it } from "vitest";
import { NETWORK_ERROR_MESSAGE, toFriendlyErrorMessage } from "@/lib/errorMessage";

const FALLBACK = "Không tải được dữ liệu.";

describe("toFriendlyErrorMessage", () => {
  it("returns the server message when the response carries one", () => {
    const error = { response: { status: 409, data: { message: "Xe đã được đặt cọc." } } };
    expect(toFriendlyErrorMessage(error, FALLBACK)).toBe("Xe đã được đặt cọc.");
  });

  it("maps an axios network error to the network message", () => {
    const error = Object.assign(new Error("Network Error"), { code: "ERR_NETWORK" });
    expect(toFriendlyErrorMessage(error, FALLBACK)).toBe(NETWORK_ERROR_MESSAGE);
  });

  it("maps a bare 'Network Error' without response to the network message", () => {
    expect(toFriendlyErrorMessage(new Error("Network Error"), FALLBACK)).toBe(NETWORK_ERROR_MESSAGE);
  });

  it("uses the fallback when the response has no message", () => {
    const error = Object.assign(new Error("Request failed with status code 500"), {
      response: { status: 500, data: {} },
    });
    expect(toFriendlyErrorMessage(error, FALLBACK)).toBe(FALLBACK);
  });

  it("uses the fallback when the server message is blank", () => {
    const error = { response: { status: 400, data: { message: "   " } } };
    expect(toFriendlyErrorMessage(error, FALLBACK)).toBe(FALLBACK);
  });

  it("uses the fallback for null", () => {
    expect(toFriendlyErrorMessage(null, FALLBACK)).toBe(FALLBACK);
  });

  it("uses the fallback for undefined", () => {
    expect(toFriendlyErrorMessage(undefined, FALLBACK)).toBe(FALLBACK);
  });

  it("never exposes the raw 'Network Error' text", () => {
    expect(toFriendlyErrorMessage(new Error("Network Error"), FALLBACK)).not.toBe("Network Error");
  });

  it("network message is Vietnamese and non-empty", () => {
    expect(NETWORK_ERROR_MESSAGE).toBe("Không kết nối được máy chủ. Vui lòng thử lại sau.");
  });
});
