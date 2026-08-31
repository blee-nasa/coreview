import React from "react";
import { render } from "@testing-library/react";

import { ReactComponent } from "./ReactComponent";

describe("<ReactComponent />", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("renders a light blue outline when the react debug environment variable is set", () => {
    vi.stubEnv("REACT_DEBUG", "true");
    const { container } = render(<ReactComponent>Content</ReactComponent>);
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.style.outline).toBe("1px solid rgb(var(--bs-info-rgb))");
    expect(wrapper.classList).toContain("rounded");
  });

  it("renders no outline when the react debug environment variable is not set", () => {
    vi.stubEnv("REACT_DEBUG", "");
    const { container } = render(<ReactComponent>Content</ReactComponent>);
    expect(container.firstElementChild).toBeNull();
    expect(container.textContent).toBe("Content");
  });

  it("combines a provided className with its own", () => {
    vi.stubEnv("REACT_DEBUG", "true");
    const { container } = render(
      <ReactComponent className="custom">Content</ReactComponent>,
    );
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.classList).toContain("custom");
    expect(wrapper.classList).toContain("rounded");
  });
});
