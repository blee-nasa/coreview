import React, { useEffect } from "react";
import { Icon } from "../Icon";
import { ReactComponent } from "../ReactComponent";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  title?: string;
  className?: string;
  icon?: string | false;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

const TITLE_CHILDREN_WARNING =
  "Warning: <Button /> was given a title prop and children; title will be ignored.";

export const Button = ({
  title,
  children,
  className = "btn-primary",
  icon = false,
  onClick = () => {},
  ...props
}: ButtonProps) => {
  const classNames = ["btn", "pull-left", ...className.split(" ")].join(" ");

  const innerText = (children ? children : title) || (icon ? "" : "OK");

  const hasInnerText = !!innerText;

  useEffect(() => {
    if (title && children) {
      console.warn(TITLE_CHILDREN_WARNING);
    }
  }, [title, children]);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    onClick(event);
  };

  return (
    <ReactComponent tag="span">
      <button
        type="button"
        onClick={handleClick}
        className={classNames}
        {...props}
      >
        {!icon ? null : (
          <Icon name={icon} className={hasInnerText ? "me-2" : undefined} />
        )}
        {innerText}
      </button>
    </ReactComponent>
  );
};
