import React from "react";
import { render, screen } from "@testing-library/react";

import { ReviewerSection } from "./ReviewerSection";

describe("<ReviewerSection />", () => {
  it("renders a dropdown per config with the section message", () => {
    render(
      <ReviewerSection
        dropdowns={[
          { name: "chair", label: "Committee Chair" },
          { name: "member_1", label: "Committee Member" },
        ]}
        message="Committee review has ended"
      />,
    );

    expect(screen.getByText("Committee Chair")).toBeTruthy();
    expect(screen.getByText("Committee Member")).toBeTruthy();
    expect(screen.getByText(/committee review has ended/i)).toBeTruthy();
  });
});
