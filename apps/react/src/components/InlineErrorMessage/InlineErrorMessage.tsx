import React from "react";

import { ReactComponent } from "../ReactComponent";

interface InlineErrorMessageProps {
  errors: string[];
  className?: string;
}

export const InlineErrorMessage = ({
  errors,
  className,
}: InlineErrorMessageProps) => {
  const errorCount = errors.length;
  const errorWord = errorCount === 1 ? "An error" : `${errorCount} errors`;

  return errorCount < 1 ? null : (
    <ReactComponent>
      <div id="error_explanation" className={className}>
        <div className="alert alert-error alert-block">
          <button type="button" className="close" data-dismiss="alert">
            &#215;
          </button>
          {errorWord} prohibited this record from being saved:
          <ul>
            {errors.map((msg, index) => (
              <li key={index}>{msg}</li>
            ))}
          </ul>
        </div>
      </div>
    </ReactComponent>
  );
};
