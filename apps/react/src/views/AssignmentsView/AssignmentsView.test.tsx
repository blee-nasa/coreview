import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { AssignmentsView } from "./AssignmentsView";

describe("<AssignmentsView />", () => {
  it("renders without props", () => {
    const { container } = render(<AssignmentsView />);
    expect(container).toBeTruthy();
  });

  it("renders provided authors in document information", () => {
    render(
      <AssignmentsView
        documentType="Technical Report"
        subjectCategory="Computer Programming and Software"
        dueDate="2026-05-15"
        notes="Needs branch review before publication"
        authorList={[
          {
            name: "Ada Lovelace",
            affiliation: "Analytical Engine Group",
            email: "ada.lovelace@nasa.gov",
          },
          {
            name: "Grace Hopper",
            affiliation: "Compilers Branch",
            email: "grace.hopper@nasa.gov",
          },
        ]}
      />,
    );

    expect(screen.getByText(/ada lovelace/i)).toBeTruthy();
    expect(screen.getByText(/grace hopper/i)).toBeTruthy();
    expect(screen.getByText(/technical report/i)).toBeTruthy();
    expect(screen.getByText(/computer programming and software/i)).toBeTruthy();
    expect(screen.getByText(/2026-05-15/i)).toBeTruthy();
    expect(
      screen.getByText(/needs branch review before publication/i),
    ).toBeTruthy();
  });

  it("navigates to /assignments when Go Back is clicked", () => {
    const assignMock = vi.fn();
    Object.defineProperty(window, "location", {
      value: { ...window.location, assign: assignMock },
      writable: true,
      configurable: true,
    });
    render(<AssignmentsView />);
    fireEvent.click(screen.getByRole("button", { name: /go back/i }));
    expect(assignMock).toHaveBeenCalledWith("/assignments");
  });
});
