const { useReducer } = React;


const ASSIGNMENTS_VIEW_ELEMENT_NAMES = {
  INITIAL: "branch_first_id",
  CHAIR: "chair_id",
  FINAL: "branch_final_id",
  MEMBER_1: "member1_id",
  MEMBER_2: "member2_id",
  MEMBER_3: "member3_id",
  MEMBER_4: "member4_id",
  MEMBER_5: "member5_id",
}

const setReviewersReducer = (prev, next) => {
  const convertToStrings = obj => Object.fromEntries(
    Object.entries(obj)
      .map(([key, value]) =>
      ([
        key,
        !!value ? "" + value : ""
      ]))
  )

  const filterExtraneousValues = obj => Object.fromEntries(
    Object.entries(obj)
      .filter(([key, value]) => Object.values(ASSIGNMENTS_VIEW_ELEMENT_NAMES).includes(key))
  )

  return {
    ...prev,
    ...filterExtraneousValues(convertToStrings(next)),
  }
}

const AssignmentsView = ({
  assignment = {},
  document = {},
}) => {

  console.log({ document })

  const { REVIEW_PHASE, getCanReassignCommittee } = AssignmentsService;
  const { REVIEWER_TITLES, getInitialReviewerTitle, getFinalReviewerTitle } = DocumentsService;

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

  const [reviewPhase, setReviewPhase] = useState(REVIEW_PHASE.INITIAL);
  const [savedReviewers, setSavedReviewers] = useReducer(setReviewersReducer, { ...INITIAL_STATE });
  const [reviewers, setReviewers] = useReducer(setReviewersReducer, { ...INITIAL_STATE })
  const [hasChanges, setHasChanges] = useState(false);

  const [validFinal, setValidFinal] = useState(false);
  const [attemptedSave, setAttemptedSave] = useState(false);

  const options = undefined; // TODO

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

  const handleChange = ({ target: { name, value } }) => setReviewers({ [name]: value });

  useEffect(() => {
    setAttemptedSave(false);
  }, [reviewers])

  const ButtonControls = () => {

    const handleSave = () => {
      setAttemptedSave(true);
      const valid = reviewers[ELEMENT_NAMES.FINAL] !== "";
      if (valid) {
        AssignmentsService.updateAssignments({
          documentId: 2,
          assignments: reviewers,
        })
          .then(({ assignment }) => setSavedReviewers(assignment))
      } else {
        setValidFinal(false);
      }
    }
    const handleRevert = () => setReviewers({ ...savedReviewers });
    const handleGoBack = () => { }

    const canSave = hasChanges;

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
          disabled={!hasChanges}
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
    canReassignInitial = AssignmentsService.getCanReassignInitial(reviewPhase)

    const shouldShowMessage = (
      hasChanges
      && reviewers[ELEMENT_NAMES.INITIAL] === ""
      && savedReviewers[ELEMENT_NAMES.INITIAL] !== ""
    );

    const infoMessage = !shouldShowMessage ? "" :
      AssignmentsService.MESSAGES.WARN_DESELECT_INITIAL_REVIEWER;

    return (
      <div className="col">
        <Dropdown
          label={getInitialReviewerTitle()}
          placeholder="Select Initial Reviewer ..."
          name={ELEMENT_NAMES.INITIAL}
          options={options}
          value={reviewers[ELEMENT_NAMES.INITIAL]}
          onChange={handleChange}
          disabled={!canReassignInitial}
          isValid={!hasChanges && !!reviewers[ELEMENT_NAMES.INITIAL] ? true : null}
        />
        <InfoMessage emoji="⚠️" message={infoMessage} className="my-2 mx-3" />
      </div>
    )
  }

  const CommitteeReviewers = () => {
    const canReassignCommittee = getCanReassignCommittee(reviewPhase);

    const memberPlaceholder = "Select Committee Member ...";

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
              options={options}
              value={reviewers[name]}
              onChange={handleChange}
              disabled={!canReassignCommittee}
              isValid={!hasChanges && !!reviewers[name] ? true : null}
            />
          ))
        }
      </div>
    )
  }

  const FinalReviewer = () => {
    const showInvalidFinal = hasChanges && !validFinal && attemptedSave;

    const infoMessage = !showInvalidFinal ? "" :
      AssignmentsService.MESSAGES.INVALID_FINAL_REVIEWER;

    const canReassignFinal = AssignmentsService.getCanReassignFinal(reviewPhase);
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
          options={options}
          value={reviewers[ELEMENT_NAMES.FINAL]}
          onChange={handleChange}
          disabled={!canReassignFinal}
          required
          isValid={showInvalidFinal ? false : saved ? true : null}
        />
        <InfoMessage emoji="❌" message={infoMessage} className="my-2 mx-3" />
      </div>
    )
  }

  return (
    <div>
      <ButtonControls />
      <div className="row">
        <InitialReviewer />
        <CommitteeReviewers />
        <FinalReviewer />
      </div>
    </div>
  )
}

if (typeof module !== "undefined") {
  module.exports = { AssignmentsView };
}
