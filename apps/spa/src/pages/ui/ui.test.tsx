import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { Ui } from "./ui";

const primitives = Object.keys(import.meta.glob("@components/*/index.ts"))
  .map(
    (file) =>
      file
        .replace(/\/index\.ts$/, "")
        .split("/")
        .pop() ?? "",
  )
  .filter((name) => !["app-bar", "app-drawer", "nav-bar", "footer"].includes(name));

function pascalCase(name: string) {
  return name.replace(/(^|-)(\w)/g, (_: string, __: string, c: string) =>
    c.toUpperCase(),
  );
}

describe("<Ui />", () => {
  it.each(primitives)("shows a heading for the %s primitive", (name) => {
    render(<Ui />, { wrapper: MemoryRouter });
    expect(
      screen.getByRole("heading", { name: `<${pascalCase(name)} />` }),
    ).toBeTruthy();
  });
});
