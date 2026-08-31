import React from "react";

interface ReactComponentProps {
  children: React.ReactNode;
  tag?: keyof React.JSX.IntrinsicElements;
  className?: string;
}

const OUTLINE_STYLE = { outline: "1px solid rgb(var(--bs-info-rgb))" };

export const ReactComponent = ({
  children,
  tag = "div",
  className,
}: ReactComponentProps) => {
  const Tag = tag;

  if (!process.env.REACT_DEBUG) {
    return children;
  }

  return (
    <Tag
      className={["rounded", className].filter(Boolean).join(" ")}
      style={OUTLINE_STYLE}
    >
      {children}
    </Tag>
  );
};
