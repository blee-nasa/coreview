import React from "react";

import { ReactComponent } from "../ReactComponent";

interface MailtoProps {
  person?: Person;
  label?: string;
  subject?: string;
  className?: string;
}

const validEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const DEFAULT_PERSON: Person = {
  name: "",
  email: "",
};

export const Mailto = ({
  person = DEFAULT_PERSON,
  label,
  subject,
  className,
}: MailtoProps) => {
  const personIsValid = !!person.name?.length && validEmail(person.email);

  return (
    <ReactComponent tag="span">
      {personIsValid ? (
        <a
          className={className}
          href={`mailto:${person.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`}
        >
          {label ? label : person.name}
        </a>
      ) : (
        <span className={className}>
          {person.name?.length ? person.name : "Not provided"}
        </span>
      )}
    </ReactComponent>
  );
};
