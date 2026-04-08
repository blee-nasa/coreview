import React from 'react';

interface MailtoProps {
  person?: Person;
  label?: string;
  subject?: string;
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
}: MailtoProps) => {

  const personIsValid = person && person.name?.length && validEmail(person.email);

  const ValidMailto = () => (
    <a
      href={`mailto:${person.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`}>
      {label ? label : person.name}
    </a>
  )

  const InvalidMailto = () => (
    <span>
      {person.name?.length ? person.name : "Not provided"}
    </span>
  );

  return personIsValid ? <ValidMailto /> : <InvalidMailto />;
}
