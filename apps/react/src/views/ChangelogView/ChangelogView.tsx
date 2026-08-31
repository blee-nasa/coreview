import React from "react";

import ChangeLog from "@changelog";
import ReactMarkdown from "react-markdown";
import { ReactComponent } from "@components";

export const ChangelogView = () => (
  <ReactComponent>
    <div className="container my-2">
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <>
              <h1>{children}</h1>
              <hr />
            </>
          ),
          h5: ({ children }) => (
            <>
              <h5>{children}</h5>
              <hr className="mb-4" />
            </>
          ),
          ul: ({ children }) => <ul className="my-3">{children}</ul>,
          a: ({ children, href }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {ChangeLog}
      </ReactMarkdown>
    </div>
  </ReactComponent>
);
