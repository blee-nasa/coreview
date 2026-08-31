import React from "react";
import { render, screen } from "@testing-library/react";
import { DocumentInformation } from "./DocumentInformation";

describe("<DocumentInformation />", () => {
  it("renders without props", () => {
    render(<DocumentInformation />);

    expect(screen.getByText(/no title provided/i)).toBeTruthy();
    expect(screen.getByText(/no authors provided/i)).toBeTruthy();
    expect(screen.getByText(/no document type provided/i)).toBeTruthy();
    expect(screen.getByText(/no subject category provided/i)).toBeTruthy();
    expect(screen.getByText(/no notes provided/i)).toBeTruthy();
    expect(screen.getByText(/no due date provided/i)).toBeTruthy();
  });

  it("renders the requested document attributes", () => {
    render(
      <DocumentInformation
        title="Scientific Cromulence: Embiggening the Peer Review Process"
        authorList={[{ name: "Gordon Freeman" }]}
        documentType="Technical Report"
        subjectCategory="Computer Science"
        dueDate="2024-12-31"
        notes="This is a note about the document."
      />,
    );

    expect(
      screen.getByText(
        /scientific cromulence: embiggening the peer review process/i,
      ),
    ).toBeTruthy();
    expect(screen.getByText(/gordon freeman/i)).toBeTruthy();
    expect(screen.getByText(/technical report/i)).toBeTruthy();
    expect(screen.getByText(/computer science/i)).toBeTruthy();
    expect(screen.getByText(/this is a note about the document/i)).toBeTruthy();
    expect(screen.getByText(/2024-12-31/i)).toBeTruthy();
  });

  it('renders two authors with "and" and no comma', () => {
    const { container } = render(
      <DocumentInformation
        authorList={[{ name: "Ada Lovelace" }, { name: "Grace Hopper" }]}
      />,
    );

    expect(container.textContent).toContain("Ada Lovelace and Grace Hopper");
  });

  it('renders three or more authors with commas and "and" before the last author', () => {
    const { container } = render(
      <DocumentInformation
        authorList={[
          { name: "Ada Lovelace" },
          { name: "Grace Hopper" },
          { name: "Margaret Hamilton" },
        ]}
      />,
    );

    expect(container.textContent).toContain(
      "Ada Lovelace, Grace Hopper, and Margaret Hamilton",
    );
  });

  it("renders an author with no name without crashing", () => {
    const { container } = render(
      <DocumentInformation authorList={[{}, { name: "Grace Hopper" }]} />,
    );

    expect(container.textContent).toContain("Grace Hopper");
  });

  it("falls back when due date is null and notes are blank", () => {
    render(
      <DocumentInformation dueDate={null as unknown as string} notes="" />,
    );

    expect(screen.getByText(/no due date provided/i)).toBeTruthy();
    expect(screen.getByText(/no notes provided/i)).toBeTruthy();
    expect(screen.queryByText(/^\s*null\s*$/i)).toBeNull();
  });

  it("combines a provided className with its own", () => {
    const { container } = render(<DocumentInformation className="custom" />);
    expect(container.querySelector("div.custom")).toBeTruthy();
  });
});
