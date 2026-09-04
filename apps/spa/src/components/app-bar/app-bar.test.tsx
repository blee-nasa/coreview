import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BrowserRouter } from "react-router";

import { MetadataProvider } from "@contexts";
import { getMetadata } from "@services";
import { metadataFixture } from "@fixtures";

import { AppBar } from "./app-bar";

vi.mock("@services", () => ({
  getMetadata: vi.fn(),
}));

function renderAppBar() {
  vi.mocked(getMetadata).mockResolvedValue(metadataFixture);
  return render(
    <MetadataProvider>
      <BrowserRouter>
        <AppBar />
      </BrowserRouter>
    </MetadataProvider>,
  );
}

describe("<AppBar />", () => {
  it("renders 'CoReview · {branchNameShort}'", async () => {
    renderAppBar();
    expect(await screen.findByText("CoReview · SSP")).toBeTruthy();
  });
});
