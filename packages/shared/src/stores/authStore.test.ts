import { beforeEach, describe, expect, it } from "vitest";

import { useAuthStore } from "@soldcars/shared/stores/authStore";

// QĐ-35: access token chỉ ở bộ nhớ; localStorage chỉ giữ gợi ý phiên và thông tin hiển thị.
describe("authStore persistence", () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({ accessToken: null, hasSession: false, user: null });
  });

  it("does not write the access token to localStorage", () => {
    useAuthStore.getState().setTokens("header.payload.signature");

    expect(localStorage.getItem("soldcars-auth") ?? "").not.toContain("header.payload.signature");
  });

  it("remembers that this browser has a session", () => {
    useAuthStore.getState().setTokens("header.payload.signature");

    expect(JSON.parse(localStorage.getItem("soldcars-auth") ?? "{}").state.hasSession).toBe(true);
  });

  it("forgets the session on logout", () => {
    useAuthStore.getState().setTokens("header.payload.signature");

    useAuthStore.getState().logout();

    expect(useAuthStore.getState().hasSession).toBe(false);
  });
});
