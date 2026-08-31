import React from "react";
import { ReactComponent } from "../ReactComponent";

export const InfoMessage = ({
  emoji = "ℹ️",
  message = "",
  style = {},
  ...props
}) => {
  const hasMessage = !!("" + message).length;

  return (
    <ReactComponent>
      <div style={{ opacity: hasMessage ? null : 0, ...style }} {...props}>
        <span>
          {emoji}{" "}
          <em>
            <small>{message || " "}</small>
          </em>
        </span>
      </div>
    </ReactComponent>
  );
};
