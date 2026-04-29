import { AssignmentsService, ApplicationService, DocumentsService, IconsService, UsersService } from '@services';
import { Button, DocumentInformation, Dropdown, InfoMessage, InlineErrorMessage, SectionInfoHeader, StrivesTable } from '@components';
import type { AuthorProps } from '@components';

import React from 'react';
import { useState, useReducer, useEffect } from 'react';
import { DropdownOption } from '@/components/Dropdown/Dropdown';


const ASSIGNMENTS_VIEW_ELEMENT_NAMES = AssignmentsService.ELEMENT_NAMES;

const setReviewersReducer = (prev: Record<string, any>, next: Record<string, any>) => {
  const convertToStrings = (obj: Record<string, any>) => Object.fromEntries(
    Object.entries(obj)
      .map(([key, value]) =>
      ([
        key,
        !!value ? "" + value : ""
      ]))
  )

  const filterExtraneousValues = (obj: Record<string, any>) => Object.fromEntries(
    Object.entries(obj)
      .filter(([key, value]) => Object.values(ASSIGNMENTS_VIEW_ELEMENT_NAMES).includes(key))
  )

  return {
    ...prev,
    ...filterExtraneousValues(convertToStrings(next)),
  }
}

const EMPTY_ASSIGNMENT: Record<string, any> = {};
const EMPTY_ARRAY: any[] = [];

interface AssignmentsViewProps {
  assignment?: Record<string, any>,
  isReassignment?: boolean,
  documentId?: number | undefined,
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
  reviewPhase = AssignmentsService.REVIEW_PHASE.INITIAL,
  firstReviewerLabel = DocumentsService.REVIEWER_TITLES.INITIAL.DEFAULT,
  firstReviewEndedMessage = AssignmentsService.MESSAGES.FIRST_REVIEW_ENDED,
  firstReviewers = EMPTY_ARRAY,
  committeeReviewers = EMPTY_ARRAY,
  finalReviewers = EMPTY_ARRAY,
  errors = EMPTY_ARRAY,
}: AssignmentsViewProps) => {

  const { REVIEW_PHASE, getCanReassignCommittee } = AssignmentsService;
  const { REVIEWER_TITLES, getFinalReviewerTitle } = DocumentsService;
  const { mapUsersToDropdownOptions } = UsersService;

  const ELEMENT_NAMES = ASSIGNMENTS_VIEW_ELEMENT_NAMES;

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

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = event.target;
    setReviewers({ [name]: value });
  };

  const onClear = (name: string) => {
    setReviewers({ [name]: "" });
  }

  useEffect(() => {
    setAttemptedSave(false);
  }, [reviewers])

  useEffect(() => {
    ApplicationService.setTitle({ title });
  }, []);

  const DocInfo = () => (
    <DocumentInformation
      title={documentTitle}
      authorList={authorList}
      documentType={documentType}
      subjectCategory={subjectCategory}
      dueDate={dueDate}
      notes={notes}
    />
  )

  const AssignReviewersHeader = () => (
    <SectionInfoHeader
      title={title}
      helpLink="assignment_edit.html"
    />
  )

  const ButtonControls = () => {
    const { navigateTo, ROUTES: { ASSIGNMENTS } } = ApplicationService;

    const handleSave = () => {
      setAttemptedSave(true);
      const valid = reviewers[ELEMENT_NAMES.FINAL] !== "" && !!documentId;
      if (valid) {
        setIsLoading(true);
        AssignmentsService.updateAssignments({
          documentId,
          assignments: reviewers,
        })
          .then(({ assignment, reviewPhase, notice }) => {
            setSavedReviewers(assignment);
            setCurrentReviewPhase(reviewPhase);
            console.log({ notice }) // TODO: Toasts!
          })
          .finally(() => setIsLoading(false))
      } else {
        setValidFinal(false);
      }
    }
    const handleRevert = () => setReviewers({ ...savedReviewers });
    const handleGoBack = () => navigateTo(ASSIGNMENTS);

    const canSave = hasChanges && !isLoading;

    return (
      <div className="d-flex col justify-content-center gap-3 pb-3">
        <Button
          icon={IconsService.ICONS.SAVE}
          title="Save Changes"
          onClick={handleSave}
          disabled={!canSave}
        />
        <Button
          className="btn-secondary"
          icon={IconsService.ICONS.UNDO}
          title="Revert"
          onClick={handleRevert}
          disabled={!canSave}
        />
        <Button
          className="btn-light"
          icon={IconsService.ICONS.GO_BACK}
          title="Go Back"
          onClick={handleGoBack}
        />
      </div>
    )
  }

  const InitialReviewer = () => {
    const firstReviewEnded = currentReviewPhase !== REVIEW_PHASE.INITIAL;
    const hasValue = reviewers[ELEMENT_NAMES.INITIAL];

    const emoji = firstReviewEnded ? "ℹ️" : "⚠️";
    const infoMessage = firstReviewEnded ? firstReviewEndedMessage :
      hasChanges && !hasValue ? AssignmentsService.MESSAGES.WARN_DESELECT_INITIAL_REVIEWER :
        "";

    return (
      <div className="col">
        <Dropdown
          label={firstReviewerLabel}
          placeholder="Select Initial Reviewer ..."
          name={ELEMENT_NAMES.INITIAL}
          options={firstReviewerOptions}
          value={reviewers[ELEMENT_NAMES.INITIAL]}
          onChange={handleChange}
          onClear={() => onClear(ELEMENT_NAMES.INITIAL)}
          disabled={firstReviewEnded}
          isValid={!hasChanges && !!reviewers[ELEMENT_NAMES.INITIAL] ? true : undefined}
        />
        <InfoMessage emoji={emoji} message={infoMessage} className="my-2 mx-3" />
      </div>
    )
  }

  const CommitteeReviewers = () => {
    const canReassignCommittee = getCanReassignCommittee(currentReviewPhase);

    const memberPlaceholder = "Select Committee Member ...";

    const infoMessage = !canReassignCommittee ? AssignmentsService.MESSAGES.COMMITTEE_REVIEW_ENDED : "";

    const getExclusiveCommitteeOptions = (name: string) => {
      const members = [
        ELEMENT_NAMES.CHAIR,
        ELEMENT_NAMES.MEMBER_1,
        ELEMENT_NAMES.MEMBER_2,
        ELEMENT_NAMES.MEMBER_3,
        ELEMENT_NAMES.MEMBER_4,
        ELEMENT_NAMES.MEMBER_5,
      ]
        .filter(elementName => !!reviewers[elementName] && elementName != name)
        .map(elementName => reviewers[elementName]);

      return committeeReviewerOptions.map((option: DropdownOption) => ({
        ...option,
        label: members.includes(option.value) ? `${option.label} (On Committee)` : option.label,
        disabled: members.includes(option.value),
      }))
    }

    return (
      <div className="col">
        {
          [
            [REVIEWER_TITLES.COMMITTEE.CHAIR, ELEMENT_NAMES.CHAIR, "Select Committee Chair ...",],
            [REVIEWER_TITLES.COMMITTEE.MEMBER, ELEMENT_NAMES.MEMBER_1, memberPlaceholder,],
            [REVIEWER_TITLES.COMMITTEE.MEMBER, ELEMENT_NAMES.MEMBER_2, memberPlaceholder,],
            [REVIEWER_TITLES.COMMITTEE.MEMBER, ELEMENT_NAMES.MEMBER_3, memberPlaceholder,],
            [REVIEWER_TITLES.COMMITTEE.MEMBER, ELEMENT_NAMES.MEMBER_4, memberPlaceholder,],
            [REVIEWER_TITLES.COMMITTEE.MEMBER, ELEMENT_NAMES.MEMBER_5, memberPlaceholder,],
          ].map(([label, name, placeholder]) => (
            <Dropdown
              className="mb-1"
              key={name}
              label={label}
              placeholder={placeholder}
              name={name}
              options={getExclusiveCommitteeOptions(name)}
              value={reviewers[name]}
              onChange={handleChange}
              onClear={() => onClear(name)}
              disabled={!canReassignCommittee}
              isValid={!hasChanges && !!reviewers[name] ? true : undefined}
            />
          ))
        }
        <InfoMessage emoji="ℹ️" message={infoMessage} className="my-2 mx-3" />
      </div>
    )
  }

  const FinalReviewer = () => {
    const showInvalidFinal = hasChanges && !validFinal && attemptedSave;

    const infoMessage = !showInvalidFinal ? "" :
      AssignmentsService.MESSAGES.INVALID_FINAL_REVIEWER;

    const canReassignFinal = AssignmentsService.getCanReassignFinal(currentReviewPhase);
    const saved = !hasChanges && !!reviewers[ELEMENT_NAMES.FINAL];

    useEffect(() => {
      if (reviewers[ELEMENT_NAMES.FINAL] !== "") setValidFinal(true);
    }, [reviewers])

    return (
      <div className="col">
        <Dropdown
          label={getFinalReviewerTitle()}
          placeholder="Select Final Reviewer ..."
          name={ELEMENT_NAMES.FINAL}
          options={finalReviewerOptions}
          value={reviewers[ELEMENT_NAMES.FINAL]}
          onChange={handleChange}
          disabled={!canReassignFinal}
          required
          isValid={showInvalidFinal ? false : saved ? true : undefined}
          onClear={() => onClear(ELEMENT_NAMES.FINAL)}
        />
        <InfoMessage emoji="❌" message={infoMessage} className="my-2 mx-3" />
      </div>
    )
  }

  return (
    <div className="container">
      <InlineErrorMessage errors={errors} />
      <DocInfo />
      <AssignReviewersHeader />
      <ButtonControls />
      <div className="row">
        <InitialReviewer />
        <CommitteeReviewers />
        <FinalReviewer />
      </div>
      <StrivesTable />
    </div>
  )
}

