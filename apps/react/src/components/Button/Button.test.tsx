import React from "react";
import { render, screen } from "@testing-library/react";
import { Button } from "./Button";

describe("<Button />", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders without props", () => {
    const { container } = render(<Button />);
    expect(container).toBeTruthy();
  });

  it("combines a provided className with its own", () => {
    render(<Button className="custom" title="Go" />);
    const button = screen.getByRole("button");
    expect(button.classList).toContain("custom");
    expect(button.classList).toContain("btn");
  });

  it('renders "OK" when neither title, children, nor icon are provided', () => {
    render(<Button />);
    expect(screen.getByRole("button").textContent).toContain("OK");
  });

  it('does not render "OK" when an icon is provided without title or children', () => {
    render(<Button icon="save" />);
    expect(screen.getByRole("button").textContent).not.toContain("OK");
  });

  it("renders the title as button text", () => {
    render(<Button title="Save" />);
    expect(screen.getByRole("button").textContent).toContain("Save");
  });

  it("renders children as button text when title is empty", () => {
    render(
      <Button title="">
        <strong>Delete</strong>
      </Button>,
    );
    expect(screen.getByRole("button").textContent).toContain("Delete");
  });

  it("warns when both title and children are provided", () => {
    const spy = vi.spyOn(console, "warn");
    render(<Button title="Save">Delete</Button>);
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("<Button /> was given a title prop and children"),
    );
  });

  it("does not warn when only title is provided", () => {
    const spy = vi.spyOn(console, "warn");
    render(<Button title="Save" />);
    expect(spy).not.toHaveBeenCalled();
  });

  it("does not warn when only children are provided", () => {
    const spy = vi.spyOn(console, "warn");
    render(<Button title="">Save</Button>);
    expect(spy).not.toHaveBeenCalled();
  });
});
