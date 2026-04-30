import React from 'react';
import { Author } from '@/components/Author/Author';
import type { AuthorProps } from '@/components/Author/Author';
import { Bullet } from '@/components/Bullet/Bullet';
import { Icon } from '@/components/Icon/Icon';
import { IconsService } from '@services';

interface DocumentInformationProps extends React.HTMLAttributes<HTMLDivElement> {
  authorList?: AuthorProps[] | null;
  documentType?: string | null;
  subjectCategory?: string | null;
  notes?: string | null;
  dueDate?: string | null;
  className?: string;
}

const DEFAULT_TITLE = 'No Title Provided';
const DEFAULT_AUTHOR_LIST: AuthorProps[] = [{ name: 'No Authors Provided' }];
const DEFAULT_DOCUMENT_TYPE = 'No Document Type Provided';
const DEFAULT_SUBJECT_CATEGORY = 'No Subject Category Provided';
const DEFAULT_NOTES = 'No Notes Provided';
const DEFAULT_DUE_DATE = 'No Due Date Provided';

export const DocumentInformation = ({
  title = DEFAULT_TITLE,
  authorList = DEFAULT_AUTHOR_LIST,
  documentType = DEFAULT_DOCUMENT_TYPE,
  subjectCategory = DEFAULT_SUBJECT_CATEGORY,
  notes = DEFAULT_NOTES,
  dueDate = DEFAULT_DUE_DATE,
  className,
  ...props
}: DocumentInformationProps) => {

  const classNames = [
    ...(className || '').split(' '),
    "mt-3",
    "mb-2",
    "mx-4",
    "py-2",
    "px-4",
    "border",
    "rounded",
  ].join(' ');

  const normalizeText = (value: string | null | undefined, fallback: string) => {
    if (value === null || value === undefined) return fallback;
    return value.trim() === '' ? fallback : value;
  }

  const normalizedTitle = normalizeText(title, DEFAULT_TITLE);
  const normalizedDocumentType = normalizeText(documentType, DEFAULT_DOCUMENT_TYPE);
  const normalizedSubjectCategory = normalizeText(subjectCategory, DEFAULT_SUBJECT_CATEGORY);
  const normalizedNotes = normalizeText(notes, DEFAULT_NOTES);
  const normalizedDueDate = normalizeText(dueDate, DEFAULT_DUE_DATE);
  const normalizedAuthorList = authorList && authorList.length > 0 ? authorList : DEFAULT_AUTHOR_LIST;

  const hasNotes = normalizedNotes !== DEFAULT_NOTES;
  const hasDueDate = normalizedDueDate !== DEFAULT_DUE_DATE;
  const hasAuthors = normalizedAuthorList !== DEFAULT_AUTHOR_LIST;

  const TypeAndCategory = () => (
    <div className="fst-italic opacity-75">
      <span>
        {normalizedDocumentType}
        <Bullet />
        {normalizedSubjectCategory}
      </span>
    </div>
  )

  const Title = () => (
    <h4 className="mt-2 mb-1">
      <Icon name={IconsService.ICONS.DOCUMENT} className="me-2" />
      <strong>{normalizedTitle}</strong>
    </h4>
  );

  const Authors = () => {
    return (
      <div className="mt-2 mb-3">
        <span className={`d-flex flex-wrap ${!hasAuthors ? "fst-italic opacity-75" : ""}`}>
          {normalizedAuthorList.map((author, index) => {
            const isLast = index === normalizedAuthorList.length - 1;
            const hasMultiple = normalizedAuthorList.length > 1;

            const prefix = isLast && hasMultiple ? 'and\u00a0' : '';
            const separator = isLast ? '' : normalizedAuthorList.length === 2 ? '' : ',';

            return (
              <span key={`${author?.name ?? 'author'}-${index}`} style={{ whiteSpace: 'nowrap' }}>
                {prefix}<Author {...author} />{separator}&nbsp;
              </span>
            )
          })}
        </span>
      </div>
    )
  }

  const DueDate = () => (
    <div className="mb-1">
      <small className="text-muted text-uppercase fw-semibold me-1">Due Date</small>
      <span className={!hasDueDate ? "fst-italic opacity-75" : undefined}>
        {normalizedDueDate}
      </span>
    </div>
  )

  const Notes = () => (
    <div>
      <small className="text-muted text-uppercase fw-semibold me-1">Notes</small>
      <span className={!hasNotes ? "fst-italic opacity-75" : undefined}>
        {normalizedNotes}
      </span>
    </div>
  )

  return (
    <div className={classNames} {...props}>
      <TypeAndCategory />
      <Title />
      <Authors />
      <DueDate />
      <Notes />
    </div >
  )
}
