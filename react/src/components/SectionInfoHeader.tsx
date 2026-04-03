import React from 'react';
import { ApplicationService } from '@api';

export const SectionInfoHeader = ({
  title = "Section Header",
  subtitle = "",
  helpLink = "",
}) => {
  //TODO: Replace everywhere that uses this sort of popup with a modal, once modals are implemented.

  const url = `${ApplicationService.RAILS_URL}/help_files/${helpLink}`;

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

  const handleClick = event => {
    event.preventDefault();
    window.open(
      url,
      'Help',
      popupSettings
    );
  }

  return (
    <h5>
      <a href={url} className="btn btn-link btn-lg" onClick={handleClick}>
        <i className="fa fa-info-circle" />
      </a>
      {title}
      {" "}
      <Subtitle />
    </h5>
  )
}

