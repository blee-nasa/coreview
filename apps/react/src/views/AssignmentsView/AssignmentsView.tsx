import React, { useState, useReducer, useEffect } from 'react';

import { ELEMENT_NAMES, REVIEW_PHASE, MESSAGES, REVIEWER_TITLES, ROUTES, ICONS, getCanReassignCommittee, getCanReassignFinal, getFinalReviewerTitle, mapUsersToDropdownOptions, updateAssignments, setTitle, navigateTo } from '@api';

import { Button, DocumentInformation, InlineErrorMessage, ReactComponent, SectionInfoHeader, StrivesTable } from '@components';
import { ReviewerSection } from './components';

import type { AuthorProps } from '@components';

const setReviewersReducer = (prev: Record<string, string>, next: Record<string, unknown>) => {
  const convertToStrings = (obj: Record<string, unknown>) => Object.fromEntries(
    Object.entries(obj)
      .map(([key, value]) =>
      ([
        key,
        !!value ? "" + value : ""
      ]))
  )

  const filterExtraneousValues = (obj: Record<string, string>) => Object.fromEntries(
    Object.entries(obj)
      .filter(([key]) => Object.values(ELEMENT_NAMES).includes(key))
  )

  return {
    ...prev,
    ...filterExtraneousValues(convertToStrings(next)),
  }
}

const EMPTY_ASSIGNMENT = {};
const EMPTY_ARRAY: any[] = [];

const INITIAL_STATE = {
  [ELEMENT_NAMES.INITIAL]: "",
  [ELEMENT_NAMES.FINAL]: "",
  [ELEMENT_NAMES.CHAIR]: "",
  [ELEMENT_NAMES.MEMBER_1]: "",
  [ELEMENT_NAMES.MEMBER_2]: "",
  [ELEMENT_NAMES.MEMBER_3]: "",
  [ELEMENT_NAMES.MEMBER_4]: "",
  [ELEMENT_NAMES.MEMBER_5]: "",
}

const COMMITTEE_MEMBER_NAMES = [
  ELEMENT_NAMES.CHAIR,
  ELEMENT_NAMES.MEMBER_1,
  ELEMENT_NAMES.MEMBER_2,
  ELEMENT_NAMES.MEMBER_3,
  ELEMENT_NAMES.MEMBER_4,
  ELEMENT_NAMES.MEMBER_5,
]

const MEMBER_PLACEHOLDER = "Select Committee Member ...";

interface AssignmentsViewProps {
  assignment?: Record<string, any>,
  isReassignment?: boolean,
  documentId?: number,
  documentTitle?: string,
  documentType?: string,
  subjectCategory?: string,
  dueDate?: string,
  notes?: string,
  authorList?: AuthorProps[],
  reviewPhase?: string,
  firstReviewerLabel?: string,
  firstReviewEndedMessage?: string,
  firstReviewers?: Array<Record<string, any>>,
  committeeReviewers?: Array<Record<string, any>>,
  finalReviewers?: Array<Record<string, any>>,
  errors?: Array<string>,
}

export const AssignmentsView = ({
  assignment = EMPTY_ASSIGNMENT,
  isReassignment = false,
  documentId,
  documentTitle = "document",
  documentType,
  subjectCategory,
  dueDate,
  notes,
  authorList = EMPTY_ARRAY,
  reviewPhase = REVIEW_PHASE.INITIAL,
  firstReviewerLabel = REVIEWER_TITLES.INITIAL.DEFAULT,
  firstReviewEndedMessage = MESSAGES.FIRST_REVIEW_ENDED,
  firstReviewers = EMPTY_ARRAY,
  committeeReviewers = EMPTY_ARRAY,
  finalReviewers = EMPTY_ARRAY,
  errors = EMPTY_ARRAY,
}: AssignmentsViewProps) => {

  const [currentReviewPhase, setCurrentReviewPhase] = useState(REVIEW_PHASE.INITIAL);
  const [savedReviewers, setSavedReviewers] = useReducer(setReviewersReducer, { ...INITIAL_STATE });
  const [reviewers, setReviewers] = useReducer(setReviewersReducer, { ...INITIAL_STATE })
  const [hasChanges, setHasChanges] = useState(false);

  const [validFinal, setValidFinal] = useState(false);
  const [attemptedSave, setAttemptedSave] = useState(false);

  const [firstReviewerOptions, setFirstReviewerOptions] = useState([]);
  const [committeeReviewerOptions, setCommitteeReviewerOptions] = useState([]);
  const [finalReviewerOptions, setFinalReviewerOptions] = useState([]);

  const [isLoading, setIsLoading] = useState(false);

  const title = `${isReassignment ? 'Reassign' : 'Assign'} Reviewers`;

  useEffect(() => {
    setFirstReviewerOptions(mapUsersToDropdownOptions(firstReviewers))
  }, [firstReviewers])

  useEffect(() => {
    setCommitteeReviewerOptions(mapUsersToDropdownOptions(committeeReviewers))
  }, [committeeReviewers])

  useEffect(() => {
    setFinalReviewerOptions(mapUsersToDropdownOptions(finalReviewers))
  }, [finalReviewers])

  useEffect(() => {
    setCurrentReviewPhase(reviewPhase);
  }, [reviewPhase])

  useEffect(() => {
    setReviewers(assignment);
    setSavedReviewers(assignment);
  }, [assignment])

  useEffect(() => {
    const changed = !!Object.keys(savedReviewers)
      .filter(key => reviewers[key] !== savedReviewers[key])
      .length;

    setHasChanges(changed);
  }, [reviewers, savedReviewers]);

  const handleChange = ({ target: { name, value } }: { target: { name?: string, value: string } }) => {
    if (!name) return;
    setReviewers({ [name]: value });
  }

  useEffect(() => {
    setAttemptedSave(false);
  }, [reviewers])

  useEffect(() => {
    setTitle({ title });
  }, []);

  useEffect(() => {
    if (reviewers[ELEMENT_NAMES.FINAL] !== "") setValidFinal(true);
  }, [reviewers])

  const handleSave = () => {
    setAttemptedSave(true);
    const valid = reviewers[ELEMENT_NAMES.FINAL] !== "";
    if (valid) {
      setIsLoading(true);
      updateAssignments({
        documentId,
        assignments: reviewers,
      })
        .then(({ assignment, reviewPhase, notice }) => {
          setSavedReviewers(assignment);
          setCurrentReviewPhase(reviewPhase);
          console.log({ notice })
        })
        .finally(() => setIsLoading(false))
    } else {
      setValidFinal(false);
    }
  }

  const handleRevert = () => setReviewers({ ...savedReviewers });
  const handleGoBack = () => navigateTo(ROUTES.ASSIGNMENTS);

  const canSave = hasChanges && !isLoading;

  const firstReviewEnded = currentReviewPhase !== REVIEW_PHASE.INITIAL;
  const initialEmoji = firstReviewEnded ? "ℹ️" : "⚠️";
  const initialInfoMessage = firstReviewEnded ? firstReviewEndedMessage :
    hasChanges && !reviewers[ELEMENT_NAMES.INITIAL] ? MESSAGES.WARN_DESELECT_INITIAL_REVIEWER :
      "";

  const canReassignCommittee = getCanReassignCommittee(currentReviewPhase);
  const committeeInfoMessage = !canReassignCommittee ? MESSAGES.COMMITTEE_REVIEW_ENDED : "";

  const getExclusiveCommitteeOptions = (name: string) => {
    const members = COMMITTEE_MEMBER_NAMES
      .filter(elementName => !!reviewers[elementName] && elementName != name)
      .map(elementName => reviewers[elementName]);

    return committeeReviewerOptions.map((option: { label: string, value: string }) => ({
      ...option,
      label: members.includes(option.value) ? `${option.label} (On Committee)` : option.label,
      disabled: members.includes(option.value),
    }))
  }

  const committeeDropdowns = [
    [REVIEWER_TITLES.COMMITTEE.CHAIR, ELEMENT_NAMES.CHAIR, "Select Committee Chair ...",],
    [REVIEWER_TITLES.COMMITTEE.MEMBER, ELEMENT_NAMES.MEMBER_1, MEMBER_PLACEHOLDER,],
    [REVIEWER_TITLES.COMMITTEE.MEMBER, ELEMENT_NAMES.MEMBER_2, MEMBER_PLACEHOLDER,],
    [REVIEWER_TITLES.COMMITTEE.MEMBER, ELEMENT_NAMES.MEMBER_3, MEMBER_PLACEHOLDER,],
    [REVIEWER_TITLES.COMMITTEE.MEMBER, ELEMENT_NAMES.MEMBER_4, MEMBER_PLACEHOLDER,],
    [REVIEWER_TITLES.COMMITTEE.MEMBER, ELEMENT_NAMES.MEMBER_5, MEMBER_PLACEHOLDER,],
  ].map(([label, name, placeholder]) => ({
    className: "mb-1",
    label,
    placeholder,
    name,
    options: getExclusiveCommitteeOptions(name),
    value: reviewers[name],
    onChange: handleChange,
    disabled: !canReassignCommittee,
    isValid: !hasChanges && !!reviewers[name] ? true : undefined,
  }))

  const showInvalidFinal = hasChanges && !validFinal && attemptedSave;
  const finalInfoMessage = !showInvalidFinal ? "" : MESSAGES.INVALID_FINAL_REVIEWER;
  const canReassignFinal = getCanReassignFinal(currentReviewPhase);
  const savedFinal = !hasChanges && !!reviewers[ELEMENT_NAMES.FINAL];

  return (
    <ReactComponent>
      <div className="container">
        <InlineErrorMessage errors={errors} />
        <DocumentInformation
          className="mt-3 mb-2 mx-4 py-2 px-4 border rounded"
          title={documentTitle}
          authorList={authorList}
          documentType={documentType}
          subjectCategory={subjectCategory}
          dueDate={dueDate}
          notes={notes}
        />
        <SectionInfoHeader
          title={title}
          helpLink="assignment_edit.html"
        />
        <div className="d-flex col justify-content-center gap-3 pb-3">
          <Button
            icon={ICONS.SAVE}
            title="Save Changes"
            onClick={handleSave}
            disabled={!canSave}
          />
          <Button
            className="btn-secondary"
            icon={ICONS.UNDO}
            title="Revert"
            onClick={handleRevert}
            disabled={!canSave}
          />
          <Button
            className="btn-light"
            icon={ICONS.GO_BACK}
            title="Go Back"
            onClick={handleGoBack}
          />
        </div>
        <div className="row">
          <ReviewerSection
            dropdowns={[{
              label: firstReviewerLabel,
              placeholder: "Select Initial Reviewer ...",
              name: ELEMENT_NAMES.INITIAL,
              options: firstReviewerOptions,
              value: reviewers[ELEMENT_NAMES.INITIAL],
              onChange: handleChange,
              disabled: firstReviewEnded,
              isValid: !hasChanges && !!reviewers[ELEMENT_NAMES.INITIAL] ? true : undefined,
            }]}
            emoji={initialEmoji}
            message={initialInfoMessage}
          />
          <ReviewerSection
            dropdowns={committeeDropdowns}
            message={committeeInfoMessage}
          />
          <ReviewerSection
            dropdowns={[{
              label: getFinalReviewerTitle(),
              placeholder: "Select Final Reviewer ...",
              name: ELEMENT_NAMES.FINAL,
              options: finalReviewerOptions,
              value: reviewers[ELEMENT_NAMES.FINAL],
              onChange: handleChange,
              disabled: !canReassignFinal,
              required: true,
              isValid: showInvalidFinal ? false : savedFinal ? true : undefined,
            }]}
            emoji="❌"
            message={finalInfoMessage}
          />
        </div>
        <StrivesTable />
      </div>
    </ReactComponent>
  )
}
