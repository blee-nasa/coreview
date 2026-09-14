import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { MetadataProvider } from "@contexts";
import { getMetadata } from "@services";
import { metadataFixture } from "@fixtures";
import { Footer } from "./footer";

vi.mock("@services", () => ({
  getMetadata: vi.fn(),
  getVersion: () => "7.7.7",
  getBuildDate: () => "31 Jan 1997",
}));

function renderFooter() {
  vi.mocked(getMetadata).mockResolvedValue(metadataFixture);
  return render(
    <MemoryRouter basename="/_" initialEntries={["/_/"]}>
      <MetadataProvider>
        <Footer />
      </MetadataProvider>
      <Routes>
        <Route path="/" element={<p>home page</p>} />
        <Route path="/changelog" element={<p>changelog page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("<Footer />", () => {
  it("renders the responsible official and branch name from /api/metadata", async () => {
    renderFooter();
    expect(await screen.findByText("Cid Highwind")).toBeTruthy();
    expect(screen.getByText("Shinra Space Program")).toBeTruthy();
  });

  it("renders the app name, version, and release date", async () => {
    renderFooter();
    expect(await screen.findByText("CoReview · Version: 7.7.7 · 31 Jan 1997")).toBeTruthy();
  });

  it("renders a Change Log link that routes to /_/changelog", async () => {
    renderFooter();
    const link = await screen.findByRole("link", { name: "Change Log" });
    expect(link.getAttribute("href")).toBe("/_/changelog");
  });
});
