import React from 'react';
import { ICONS } from '@api';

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
    <i className={classNames} {...props} />
  )
}
