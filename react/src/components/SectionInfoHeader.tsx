import React from 'react';

import { ApplicationService, IconsService } from '@api';

import { Icon } from '@components';

const { getEnv } = ApplicationService;
const { ICONS } = IconsService;

export const SectionInfoHeader = ({
  title = "Section Header",
  subtitle = "",
  helpLink = "",
}) => {

  const url = `${getEnv().relativeUrl}/help_files/${helpLink}`;

  const Subtitle = () => (
    <span className="fst-italic" style={{ fontSize: "smaller" }}>
      {subtitle}
    </span>
  )

  const popupSettings = [
    "width=600",
    "height=400",
    "scrollbars=yes",
    "resizable=yes",
  ].join();

  const handleClick = (event: React.MouseEvent) => {
    event.preventDefault();
    window.open(
      url,
      'Help',
      popupSettings
    );
  }

  const InfoIcon = () => (
    <a href={url} className="btn btn-link btn-lg" onClick={handleClick}>
      <Icon name={ICONS.HELP} />
    </a>
  )

  const StandardIcon = () => (
    <span className="btn-lg p-3 d-inline-block">
      <Icon name={ICONS.DOCUMENT} />
    </span>
  )

  return (
    <h5>
      {!!helpLink ? <InfoIcon /> : <StandardIcon />}
      {title}
      {" "}
      <Subtitle />
    </h5>
  )
}

