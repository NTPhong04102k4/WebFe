import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";

import { refreshAccessToken } from "@soldcars/shared/services/api/tokenRefresh";
import { useAuthStore } from "@soldcars/shared/stores/authStore";

vi.mock("axios", async (importOriginal) => {
  const actual = await importOriginal<typeof import("axios")>();
  return { default: { ...actual.default, post: vi.fn() } };
});

const post = vi.mocked(axios.post);

function raceError() {
  return Object.assign(new Error("401"), {
    response: { status: 401, data: { errorCode: "RefreshTokenRace" } },
  });
}

function reusedError() {
  return Object.assign(new Error("401"), {
    response: { status: 401, data: { errorCode: "RefreshTokenReused" } },
  });
}

// QĐ-35: refresh token nằm trong cookie HttpOnly; FE chỉ gửi kèm cookie và giữ access token trong bộ nhớ.
describe("refreshAccessToken", () => {
  beforeEach(() => {
    post.mockReset();
    useAuthStore.setState({ accessToken: null, hasSession: true, user: null });
  });

  it("sends the request with cookies", async () => {
    post.mockResolvedValueOnce({ data: { access_token: "at-1" } });

    await refreshAccessToken();

    expect(post.mock.calls[0][2]).toEqual({ withCredentials: true });
  });

  it("sends no refresh token in the body", async () => {
    post.mockResolvedValueOnce({ data: { access_token: "at-1" } });

    await refreshAccessToken();

    expect(post.mock.calls[0][1]).toEqual({});
  });

  it("keeps the new access token in memory", async () => {
    post.mockResolvedValueOnce({ data: { access_token: "at-2" } });

    await refreshAccessToken();

    expect(useAuthStore.getState().accessToken).toBe("at-2");
  });

  it("retries once when another tab rotated the token at the same time", async () => {
    post.mockRejectedValueOnce(raceError()).mockResolvedValueOnce({ data: { access_token: "at-3" } });

    const token = await refreshAccessToken();

    expect(token).toBe("at-3");
  });

  it("does not retry when reuse was detected", async () => {
    post.mockRejectedValueOnce(reusedError());

    await expect(refreshAccessToken()).rejects.toThrow("401");
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("shares one request between concurrent callers", async () => {
    post.mockResolvedValueOnce({ data: { access_token: "at-4" } });

    await Promise.all([refreshAccessToken(), refreshAccessToken()]);

    expect(post).toHaveBeenCalledTimes(1);
  });
});
