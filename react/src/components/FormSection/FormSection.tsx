import React from 'react';

interface FormSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
}


export const FormSection = ({ children, className, ...props }: FormSectionProps) => (
  <div
    className={`p-3 border rounded ${className || ""}`}
    {...props}
  >
    {children}
  </div>
);
