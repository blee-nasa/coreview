import React from "react";

import { ICONS } from "@api";

import { Author } from "../Author";
import { Bullet } from "../Bullet";
import { Icon } from "../Icon";
import { ReactComponent } from "../ReactComponent";
import { LabeledField } from "./components";

import type { AuthorProps } from "../Author";

interface DocumentInformationProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  authorList?: AuthorProps[];
  documentType?: string | null;
  subjectCategory?: string | null;
  notes?: string | null;
  dueDate?: string | null;
  fileName?: string | null;
  wbs?: string | null;
  availability?: string | null;
  conferenceName?: string | null;
  conferenceLocation?: string | null;
  conferenceDate?: string | null;
  presenter?: string | null;
}

const DEFAULT_TITLE = "No Title Provided";
const DEFAULT_AUTHOR_LIST: AuthorProps[] = [{ name: "No Authors Provided" }];
const DEFAULT_DOCUMENT_TYPE = "No Document Type Provided";
const DEFAULT_SUBJECT_CATEGORY = "No Subject Category Provided";
const DEFAULT_NOTES = "No Notes Provided";
const DEFAULT_DUE_DATE = "No Due Date Provided";

const normalizeText = (value: string | null | undefined, fallback: string) => {
  if (value === null || value === undefined) return fallback;
  return value.trim() === "" ? fallback : value;
};

export const DocumentInformation = ({
  title = DEFAULT_TITLE,
  authorList = DEFAULT_AUTHOR_LIST,
  documentType = DEFAULT_DOCUMENT_TYPE,
  subjectCategory = DEFAULT_SUBJECT_CATEGORY,
  notes = DEFAULT_NOTES,
  dueDate = DEFAULT_DUE_DATE,
  fileName = null,
  wbs = null,
  availability = null,
  conferenceName = null,
  conferenceLocation = null,
  conferenceDate = null,
  presenter = null,
  ...props
}: DocumentInformationProps) => {
  const optionalFields = [
    { label: "File", value: fileName },
    { label: "WBS", value: wbs },
    { label: "Availability", value: availability },
    { label: "Conference Name", value: conferenceName },
    { label: "Conference Location", value: conferenceLocation },
    { label: "Conference Date", value: conferenceDate },
    { label: "Presenter", value: presenter },
  ].filter(({ value }) => !!value && value.trim() !== "");
  const normalizedTitle = normalizeText(title, DEFAULT_TITLE);
  const normalizedDocumentType = normalizeText(
    documentType,
    DEFAULT_DOCUMENT_TYPE,
  );
  const normalizedSubjectCategory = normalizeText(
    subjectCategory,
    DEFAULT_SUBJECT_CATEGORY,
  );
  const normalizedNotes = normalizeText(notes, DEFAULT_NOTES);
  const normalizedDueDate = normalizeText(dueDate, DEFAULT_DUE_DATE);
  const namedAuthors = authorList.filter(({ name }) => name?.trim());
  const normalizedAuthorList =
    namedAuthors.length > 0 ? namedAuthors : DEFAULT_AUTHOR_LIST;

  const hasNotes = normalizedNotes !== DEFAULT_NOTES;
  const hasDueDate = normalizedDueDate !== DEFAULT_DUE_DATE;
  const hasAuthors = normalizedAuthorList !== DEFAULT_AUTHOR_LIST;

  return (
    <ReactComponent>
      <div {...props}>
        <div className="fst-italic opacity-75">
          <span>
            {normalizedDocumentType}
            <Bullet />
            {normalizedSubjectCategory}
          </span>
        </div>
        <h4 className="mt-2 mb-1">
          <Icon name={ICONS.DOCUMENT} className="me-2" />
          <strong>{normalizedTitle}</strong>
        </h4>
        <div className="mt-2 mb-3">
          <span
            className={`d-flex flex-wrap ${!hasAuthors ? "fst-italic opacity-75" : ""}`}
          >
            {normalizedAuthorList.map((author, index) => {
              const isLast = index === normalizedAuthorList.length - 1;
              const hasMultiple = normalizedAuthorList.length > 1;

              const prefix = isLast && hasMultiple ? "and " : "";
              const separator = isLast
                ? ""
                : normalizedAuthorList.length === 2
                  ? ""
                  : ",";

              return (
                <span
                  key={`${author?.name ?? "author"}-${index}`}
                  style={{ whiteSpace: "nowrap" }}
                >
                  {prefix}
                  <Author {...author} />
                  {separator}&nbsp;
                </span>
              );
            })}
          </span>
        </div>
        <div className="row">
          <LabeledField
            className="col-md-4 mb-1"
            label="Due Date"
            value={normalizedDueDate}
            hasValue={hasDueDate}
          />
          {optionalFields.map(({ label, value }) => (
            <LabeledField
              key={label}
              className="col-md-4 mb-1"
              label={label}
              value={value as string}
            />
          ))}
          <LabeledField
            className="col-12 mb-1"
            label="Notes"
            value={normalizedNotes}
            hasValue={hasNotes}
          />
        </div>
      </div>
    </ReactComponent>
  );
};
