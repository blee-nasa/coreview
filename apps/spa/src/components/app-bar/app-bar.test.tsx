import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MetadataProvider } from "@contexts";
import { getMetadata } from "@services";
import { metadataFixture } from "@fixtures";
import { AppBar } from "./app-bar";
import { BrowserRouter } from "react-router";

vi.mock("@services", () => ({
  getMetadata: vi.fn(),
}));

function renderAppBar() {
  vi.mocked(getMetadata).mockResolvedValue(metadataFixture);
  return render(
    <BrowserRouter>
      <MetadataProvider>
        <AppBar />
      </MetadataProvider>
    </BrowserRouter>,
  );
}

describe("<AppBar />", () => {
  it("renders 'CoReview · {branchNameShort}' using branchNameShort from /api/metadata", async () => {
    renderAppBar();
    expect(await screen.findByText("CoReview · SSP")).toBeTruthy();
  });
});
