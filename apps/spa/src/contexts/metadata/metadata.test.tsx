import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { getMetadata } from "@services";
import { metadataFixture } from "@fixtures";
import { MetadataProvider, useMetadata } from "./metadata";

vi.mock("@services", () => ({ getMetadata: vi.fn() }));

function Consumer() {
  return <p>{useMetadata().branchName}</p>;
}

describe("<MetadataProvider />", () => {
  beforeEach(() => {
    vi.mocked(getMetadata).mockReset();
  });

  it("renders nothing until metadata is fetched, then exposes it", async () => {
    vi.mocked(getMetadata).mockResolvedValue(metadataFixture);
    render(
      <MetadataProvider>
        <Consumer />
      </MetadataProvider>,
    );

    expect(screen.queryByText("Shinra Space Program")).toBeNull();
    expect(await screen.findByText("Shinra Space Program")).toBeTruthy();
  });

  it("renders an error message instead of its children when metadata fails to load", async () => {
    vi.mocked(getMetadata).mockRejectedValue(new Error("boom"));
    render(
      <MetadataProvider>
        <Consumer />
      </MetadataProvider>,
    );

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Shinra Space Program")).toBeNull();
  });
});
