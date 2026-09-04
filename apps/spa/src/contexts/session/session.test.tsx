import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { fetchSession } from "@services";
import { userFixture } from "@fixtures";
import { SessionProvider, useSession } from "./session";

vi.mock("@services", () => ({ fetchSession: vi.fn() }));

function Consumer() {
  const user = useSession();
  if (user === undefined) return <p>loading</p>;
  return <p>{user ? user.name : "anonymous"}</p>;
}

describe("<SessionProvider />", () => {
  beforeEach(() => {
    vi.mocked(fetchSession).mockReset();
  });

  it("exposes undefined while loading, then the fetched user", async () => {
    vi.mocked(fetchSession).mockResolvedValue(userFixture);
    render(
      <SessionProvider>
        <Consumer />
      </SessionProvider>,
    );

    expect(screen.getByText("loading")).toBeTruthy();
    expect(await screen.findByText("Administrator")).toBeTruthy();
  });

  it("exposes null for an anonymous visitor", async () => {
    vi.mocked(fetchSession).mockResolvedValue(null);
    render(
      <SessionProvider>
        <Consumer />
      </SessionProvider>,
    );

    expect(await screen.findByText("anonymous")).toBeTruthy();
  });
});
