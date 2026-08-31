import React from 'react';
import { ReactComponent } from '../ReactComponent';

interface MailtoProps {
  person?: Person;
  label?: string;
  subject?: string;
  className?: string;
}

const validEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

const DEFAULT_PERSON: Person = {
  name: '',
  email: '',
}

export const Mailto = ({
  person = DEFAULT_PERSON,
  label,
  subject,
  className,
}: MailtoProps) => {

  const personIsValid = person && person.name?.length && validEmail(person.email);

  const ValidMailto = () => (
    <a
      className={className}
      href={`mailto:${person.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`}>
      {label ? label : person.name}
    </a>
  )

  const InvalidMailto = () => (
    <span className={className}>
      {person.name?.length ? person.name : "Not provided"}
    </span>
  );

  return (
    <ReactComponent inline>
      {personIsValid ? <ValidMailto /> : <InvalidMailto />}
    </ReactComponent>
  );
}
