import React from 'react';

import { getEnv, ICONS } from '@api';

import { Icon } from '../Icon';
import { ReactComponent } from '../ReactComponent';

const POPUP_SETTINGS = [
  "width=600",
  "height=400",
  "scrollbars=yes",
  "resizable=yes",
].join();

interface SectionInfoHeaderProps {
  title?: string;
  subtitle?: string;
  helpLink?: string;
  className?: string;
}

export const SectionInfoHeader = ({
  title = "Section Header",
  subtitle = "",
  helpLink = "",
  className,
}: SectionInfoHeaderProps) => {

  const url = `${getEnv().relativeUrl}/help_files/${helpLink}`;

  const handleClick = (event: React.MouseEvent) => {
    event.preventDefault();
    window.open(
      url,
      'Help',
      POPUP_SETTINGS
    );
  }

  return (
    <ReactComponent>
      <h5 className={className}>
        {!!helpLink ? (
          <a href={url} className="btn btn-link btn-lg" onClick={handleClick}>
            <Icon name={ICONS.HELP} />
          </a>
        ) : (
          <span className="btn-lg p-3 d-inline-block">
            <Icon name={ICONS.DOCUMENT} />
          </span>
        )}
        {title}
        {" "}
        <span className="fst-italic" style={{ fontSize: "smaller" }}>
          {subtitle}
        </span>
      </h5>
    </ReactComponent>
  )
}
