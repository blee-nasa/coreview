import React from 'react';
import { IconsService } from '@services';

export const Icon = ({
  name = IconsService.ICONS.DEFAULT,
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
