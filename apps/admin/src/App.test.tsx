import { screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import App from "./App";
import { renderWithProviders } from "./test/render";

describe("Admin App", () => {
  test("render AdminLogin tren route /auth/admin/login", async () => {
    renderWithProviders(<App />, { route: "/auth/admin/login" });

    const heading = await screen.findByText("Đăng nhập Admin");
    expect(heading).toBeInTheDocument();
  });
});
