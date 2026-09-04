import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { Link } from "./link";

describe("<Link />", () => {
  it("renders a client-side router link for in-app paths", () => {
    render(
      <MemoryRouter basename="/_" initialEntries={["/_/"]}>
        <Link to="/changelog">Changelog</Link>
        <Routes>
          <Route path="/" element={<p>home page</p>} />
          <Route path="/changelog" element={<p>changelog page</p>} />
        </Routes>
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: "Changelog" });
    expect(link.getAttribute("href")).toBe("/_/changelog");
    fireEvent.click(link);
    expect(screen.getByText("changelog page")).toBeTruthy();
  });

  it("renders a plain anchor for external URLs", () => {
    render(
      <MemoryRouter basename="/_" initialEntries={["/_/"]}>
        <Link to="https://nasa.gov">NASA</Link>
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "NASA" }).getAttribute("href")).toBe("https://nasa.gov");
  });
});
