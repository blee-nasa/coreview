import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { useSession } from "@contexts";
import { userFixture } from "@fixtures";
import { Home } from "./home";

vi.mock("@contexts", () => ({
  useSession: vi.fn(),
  useSetSession: () => vi.fn(),
  useToasts: () => ({ addToast: vi.fn(), clearToasts: vi.fn() }),
}));

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
}

describe("<Home />", () => {
  it("shows the dashboard for a signed-in user", () => {
    vi.mocked(useSession).mockReturnValue(userFixture);
    renderHome();
    expect(screen.getByText("Dashboard.")).toBeTruthy();
  });

  it("does not show the sign-in form for a signed-in user", () => {
    vi.mocked(useSession).mockReturnValue(userFixture);
    renderHome();
    expect(screen.queryByRole("heading", { name: "Sign in" })).toBeNull();
  });

  it("shows the sign-in form when there is no session", () => {
    vi.mocked(useSession).mockReturnValue(null);
    renderHome();
    expect(screen.getByRole("heading", { name: "Sign in" })).toBeTruthy();
  });

  it("shows nothing while the session is loading", () => {
    vi.mocked(useSession).mockReturnValue(undefined);
    renderHome();
    expect(screen.queryByRole("heading", { name: "Sign in" })).toBeNull();
  });
});
