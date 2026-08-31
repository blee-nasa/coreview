interface SubmissionType {
  NAME: string;
  MINIMUM_COMMITTEE_MEMBERS: number;
  EXCEPTION?: boolean;
}

export interface StrivesType extends SubmissionType {
  SHORT_NAME: string;
}

export const SUBMISSION_TYPES: Record<string, SubmissionType> = {
  ABSTRACTS: {
    NAME: "Abstracts",
    MINIMUM_COMMITTEE_MEMBERS: 1,
  },
  ARTICLES_REPORTS: {
    NAME: "Articles/reports not subject to additional outside peer review",
    MINIMUM_COMMITTEE_MEMBERS: 2,
  },
  BOOKS_BOOK_CHAPTERS: {
    NAME: "Books/Book chapters",
    MINIMUM_COMMITTEE_MEMBERS: 3,
  },
  CONFERENCE_PAPERS: {
    NAME: "Conference papers",
    MINIMUM_COMMITTEE_MEMBERS: 2,
  },
  CONFERENCE_POSTERS: {
    NAME: "Conference posters",
    MINIMUM_COMMITTEE_MEMBERS: 1,
  },
  CONFERENCE_PRESENTATIONS: {
    NAME: "Conference presentations or external presentations",
    MINIMUM_COMMITTEE_MEMBERS: 0,
  },
  CONFERENCE_PROCEEDINGS: {
    NAME: "Conference proceedings",
    MINIMUM_COMMITTEE_MEMBERS: 2,
  },
  NASA_CONTRACTOR_REPORTS: {
    NAME: "NASA Contractor Reports (CR)",
    MINIMUM_COMMITTEE_MEMBERS: 2,
  },
  FORMALLY_PEER_REVIEWED: {
    NAME: "Formally peer-reviewed publications (e.g. technical journal articles, NASA Technical Publications/TP)",
    MINIMUM_COMMITTEE_MEMBERS: 3,
    EXCEPTION: true,
  },
  NASA_SPECIAL_PUBLICATIONS: {
    NAME: "NASA Special Publications (SP)",
    MINIMUM_COMMITTEE_MEMBERS: 3,
  },
  NASA_TECHNICAL_MEMORANDUMS: {
    NAME: "NASA Technical Memorandums (TM)",
    MINIMUM_COMMITTEE_MEMBERS: 2,
  },
};

export const getStrivesTypes = (): StrivesType[] =>
  Object.entries(SUBMISSION_TYPES).map(([key, value]) => ({
    ...value,
    SHORT_NAME: key,
  }));
