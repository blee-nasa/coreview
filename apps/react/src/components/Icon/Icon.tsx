import React from 'react';
import { ICONS } from '@api';
import { ReactComponent } from '../ReactComponent';

export const Icon = ({
  name = ICONS.DEFAULT,
  className = "",
  ...props
}) => {

  const classNames = [
    ...(name || "").split(" "),
    ...(className || "").split(" "),
  ].join(" ")

  return !name ? null : (
    <ReactComponent tag="span">
      <i className={classNames} {...props} />
    </ReactComponent>
  )
}
