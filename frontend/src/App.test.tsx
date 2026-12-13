import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App";
import { loginAccount } from "./services/auth.api";
import { listEvents } from "./services/events.api";

vi.mock("./services/auth.api", () => ({
  loginAccount: vi.fn(),
  registerAccount: vi.fn(),
}));

vi.mock("./services/events.api", () => ({
  listEvents: vi.fn(),
  searchEvents: vi.fn(),
  getEvent: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  addEventSeats: vi.fn(),
}));

describe("App authentication flow", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, "", "/");
    vi.mocked(loginAccount).mockResolvedValue({
      accessToken: "test-access-token",
      user: {
        id: "user-1",
        name: "Alex Morgan",
        email: "alex@example.com",
        role: "USER",
        createdAt: "2030-01-01T00:00:00.000Z",
      },
    });
    vi.mocked(listEvents).mockResolvedValue([]);
  });

  it("shows sign-in first and opens the events page after successful login", async () => {
    const user = userEvent.setup();

    render(<App />);

    expect(
      await screen.findByRole("heading", { name: "Sign in to Gather" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Upcoming events" }),
    ).not.toBeInTheDocument();

    await user.type(screen.getByLabelText("Email address"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "StrongPass123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByRole("heading", { name: "Upcoming events" }),
    ).toBeInTheDocument();
    expect(loginAccount).toHaveBeenCalledWith({
      email: "alex@example.com",
      password: "StrongPass123",
    });
    expect(window.localStorage.getItem("event-ticket-token")).toBe(
      "test-access-token",
    );
  });

  it("shows user booking and admin event navigation to administrators", async () => {
    window.localStorage.setItem(
      "event-ticket-user",
      JSON.stringify({
        id: "admin-1",
        name: "Gather Admin",
        email: "admin@example.com",
        role: "ADMIN",
        createdAt: "2030-01-01T00:00:00.000Z",
      }),
    );
    window.localStorage.setItem("event-ticket-token", "admin-access-token");

    render(<App />);

    expect(
      await screen.findByRole("heading", { name: "Upcoming events" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "My bookings" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Manage events" })).toBeInTheDocument();
  });
});
