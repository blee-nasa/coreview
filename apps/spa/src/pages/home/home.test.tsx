import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { useSession } from "@contexts";
import { userFixture } from "@fixtures";
import { Home } from "./home";

vi.mock("@contexts", () => ({ useSession: vi.fn() }));

describe("<Home />", () => {
  it("renders nothing while the session is loading", () => {
    vi.mocked(useSession).mockReturnValue(undefined);
    const { container } = render(<Home />);
    expect(container.innerHTML).toBe("");
  });

  it.each([
    [userFixture, "Welcome, Administrator"],
    [null, "Not logged in"],
  ])("renders %o as '%s'", (user, text) => {
    vi.mocked(useSession).mockReturnValue(user);
    render(<Home />);
    expect(screen.getByText(text)).toBeTruthy();
  });
});
