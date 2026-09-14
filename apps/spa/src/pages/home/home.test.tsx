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

describe("<Home />", () => {
  it("shows the dashboard for a signed-in user", () => {
    vi.mocked(useSession).mockReturnValue(userFixture);
    render(<Home />);
    expect(screen.getByText("Dashboard.")).toBeTruthy();
  });

  it("shows the sign-in form when there is no session", () => {
    vi.mocked(useSession).mockReturnValue(null);
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Sign in" })).toBeTruthy();
  });
});
