import React from "react";

import { Dropdown, InfoMessage } from "@components";

import type { DropdownProps } from "@components";

interface ReviewerSectionProps {
  dropdowns: DropdownProps[];
  emoji?: string;
  message?: string;
}

export const ReviewerSection = ({
  dropdowns,
  emoji = "ℹ️",
  message = "",
}: ReviewerSectionProps) => (
  <div className="col">
    {dropdowns.map((dropdown) => (
      <Dropdown key={dropdown.name} {...dropdown} />
    ))}
    <InfoMessage emoji={emoji} message={message} className="my-2 mx-3" />
  </div>
);
