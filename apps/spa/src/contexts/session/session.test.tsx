import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { fetchSession } from "@services";
import { userFixture } from "@fixtures";
import { SessionProvider, useSession, useSetSession } from "./session";

vi.mock("@services", () => ({ fetchSession: vi.fn() }));

function Consumer() {
  const user = useSession();
  const setUser = useSetSession();
  if (user === undefined) return <p>loading</p>;
  return (
    <>
      <p>{user ? user.name : "anonymous"}</p>
      <button onClick={() => setUser(userFixture)}>sign in</button>
    </>
  );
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

  it("lets a consumer replace the session user", async () => {
    vi.mocked(fetchSession).mockResolvedValue(null);
    render(
      <SessionProvider>
        <Consumer />
      </SessionProvider>,
    );
    await screen.findByText("anonymous");

    fireEvent.click(screen.getByRole("button", { name: "sign in" }));
    expect(await screen.findByText("Administrator")).toBeTruthy();
  });
});
