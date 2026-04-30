import React from 'react';

interface InlineErrorMessageProps {
  errors?: string[];
}

export const InlineErrorMessage = ({ errors = [] }: InlineErrorMessageProps) => {
  const errorCount = errors.length;
  const errorWord = errorCount === 1 ? "An error" : `${errorCount} errors`;

  return errorCount < 1 ? null : (
    <div id="error_explanation">
      <div className="alert alert-error alert-block">
        <button type="button" className="close" data-dismiss="alert">&#215;</button>
        {errorWord} prohibited this record from being saved:
        <ul>
          {errors.map((msg, index) => (
            <li key={index}>{msg}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

