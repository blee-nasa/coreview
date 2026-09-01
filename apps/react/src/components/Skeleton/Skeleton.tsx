import React from "react";

import { ReactComponent } from "../ReactComponent";

export interface SkeletonProps {
  className?: string | string[];
  [key: string]: unknown;
}

const toClassList = (className: string | string[]) =>
  Array.isArray(className) ? className : className.split(" ");

export const Skeleton = ({ className = "", ...props }: SkeletonProps) => (
  <ReactComponent tag="span" className="d-block">
    <span className="placeholder-glow d-block" {...props}>
      <span
        className={[
          "placeholder",
          "col-12",
          "rounded-1",
          ...toClassList(className),
        ]
          .filter((cn) => !!cn)
          .join(" ")}
        style={{ opacity: 0.35 }}
      />
    </span>
  </ReactComponent>
);
