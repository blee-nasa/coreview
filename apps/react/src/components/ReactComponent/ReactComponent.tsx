import React from 'react';

interface ReactComponentProps {
  children: React.ReactNode;
  inline?: boolean;
  className?: string;
}

const OUTLINE_STYLE = { outline: '1px solid rgb(var(--bs-info-rgb))' };

export const ReactComponent = ({ children, inline = false, className }: ReactComponentProps) => {
  const Tag = inline ? 'span' : 'div';

  if (!process.env.REACT_DEBUG) {
    return children;
  }

  return (
    <Tag className={["rounded", className].filter(Boolean).join(" ")} style={OUTLINE_STYLE}>
      { children }
    </Tag>
  );
}
