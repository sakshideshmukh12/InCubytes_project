import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { registerAccount } from "../services/auth.api";
import { RegisterPage } from "./RegisterPage";

vi.mock("../services/auth.api", () => ({
  registerAccount: vi.fn(),
}));

describe("RegisterPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(registerAccount).mockResolvedValue({
      id: "user-1",
      name: "Alex Morgan",
      email: "alex@example.com",
      role: "USER",
      createdAt: "2030-01-01T00:00:00.000Z",
    });
  });

  it("registers an account and directs the user to sign in", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<p>Sign-in page</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText("Full name"), "Alex Morgan");
    await user.type(screen.getByLabelText("Email address"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "StrongPass123");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Sign-in page")).toBeInTheDocument();
    expect(registerAccount).toHaveBeenCalledWith({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "StrongPass123",
    });
  });

  it("requires a 12-character password and supports password visibility", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<p>Sign-in page</p>} />
        </Routes>
      </MemoryRouter>,
    );

    const password = screen.getByLabelText("Password");
    await user.type(password, "short");
    await user.click(screen.getByRole("button", { name: "Show password" }));

    expect(password).toHaveAttribute("type", "text");
    await user.clear(password);
    await user.type(password, "short");
    await user.type(screen.getByLabelText("Full name"), "Alex Morgan");
    await user.type(screen.getByLabelText("Email address"), "alex@example.com");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Use at least 12 characters")).toBeInTheDocument();
    expect(registerAccount).not.toHaveBeenCalled();
  });
});
