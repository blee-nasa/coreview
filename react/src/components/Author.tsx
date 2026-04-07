import React from 'react';

export interface AuthorProps {
  name?: string;
  affiliation?: string;
  email?: string;
}

const DEFAULT_NAME = 'Author';

export const Author = ({
  name = DEFAULT_NAME,
  affiliation,
  email,
}: AuthorProps) => (
  <span>
    <span>{name}</span>
    {affiliation && <span className="small text-muted"> ({affiliation})</span>}
    {email && <span className="small text-muted"> &lt;<a href={`mailto:${email}`}>{email}</a>&gt;</span>}
  </span>
)