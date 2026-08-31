import React from "react";
import { ReactComponent } from "../ReactComponent";

export interface AuthorProps {
  name?: string;
  affiliation?: string;
  email?: string;
  className?: string;
}

const DEFAULT_NAME = "Author";

export const Author = ({
  name = DEFAULT_NAME,
  affiliation,
  email,
  className,
}: AuthorProps) => (
  <ReactComponent tag="span">
    <span className={className}>
      <span>{name}</span>
      {affiliation && (
        <span className="small text-muted"> ({affiliation})</span>
      )}
      {email && (
        <span className="small text-muted">
          {" "}
          &lt;<a href={`mailto:${email}`}>{email}</a>&gt;
        </span>
      )}
    </span>
  </ReactComponent>
);
