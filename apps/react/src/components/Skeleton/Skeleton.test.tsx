import React from "react";
import { render } from "@testing-library/react";

import { Skeleton } from "./Skeleton";

describe("<Skeleton />", () => {
  it("combines a provided className with its own", () => {
    const { container } = render(<Skeleton className="col-6" />);
    const placeholder = container.querySelector(".placeholder");
    expect(placeholder?.classList).toContain("col-6");
  });
});
