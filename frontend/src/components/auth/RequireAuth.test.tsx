import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { RequireAdmin } from "./RequireAuth";
import { AuthProvider } from "../../contexts/AuthContext";

function renderAdminRoute(role: "USER" | "ADMIN") {
  window.localStorage.setItem("event-ticket-user", JSON.stringify({
    id: "user-1",
    name: "Alex Morgan",
    email: "alex@example.com",
    role,
    createdAt: "2030-01-01T00:00:00.000Z",
  }));
  window.localStorage.setItem("event-ticket-token", "test-token");

  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route element={<RequireAdmin />}>
            <Route path="/admin" element={<p>Admin dashboard</p>} />
          </Route>
          <Route path="/" element={<p>Events home</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe("RequireAdmin", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("allows administrators and redirects regular users", () => {
    const { unmount } = renderAdminRoute("ADMIN");
    expect(screen.getByText("Admin dashboard")).toBeInTheDocument();

    unmount();
    window.localStorage.clear();
    renderAdminRoute("USER");
    expect(screen.getByText("Events home")).toBeInTheDocument();
  });
});
