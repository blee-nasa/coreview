
const selectedStyle = {
  borderWidth: 1,
  borderColor: 'cyan',
  margin: 6,
  backgroundColor: 'rgba( 0, 255, 255, 0.2 )',
  display: 'flex',
  flex: 1,
}

const REVIEW_PHASE = {
  INITIAL: "initial",
  COMMITTEE: "committee",
  FINAL: "final",
}

const DEFAULT_ASSIGNMENT_STATE = {
  doc_id: '',
  branch_first_id: '',
  chair_id: '',
  member1_id: '',
  member2_id: '',
  member3_id: '',
  member4_id: '',
  member5_id: '',
  branch_final_id: '',
}

const AssignmentsForm = ({
  reviewPhase = REVIEW_PHASE.INITIAL,
  assignment: initialAssignment,
  firstReviewerLabel = "Branch first reviewer",
  firstReviewers = [],
}) => {

  console.log({ firstReviewers })

  const [assignment, setAssignment] = useState({ ...initialAssignment });

  const handleChange = () => {
    // TODO
  }

  const handleBypassInitialReview = () => {
    // TODO
  }

  const handleSubmit = () => fetchRails('/assignments', {
    authenticity_token: 'm0VDUGgT4RnEcI_OYZnGmCR7tXe1DCiDVM5hLwgeBKeuOh-5LYmSEDxY6l7hq220miKKHS6S692kfRsVIPxV3Q',
    commit: 'Submit',
    assignment: {
      // TODO
    }
  })
    .then(({ body }) => console.log({ body }))
    .catch(({ message }) => console.error(message))

  const InitialReviewer = () => (
    <div style={{ flex: 1 }}>
      <Dropdown
        label={firstReviewerLabel}
        name="branch_first_id"
        callback={handleChange}
        value={assignment.branch_first_id}
        options={
          firstReviewers.map(({ id: value, name: label }) => ({ label, value }))
        }
      />
    </div>
  )

  const CommitteeReviewers = () => (
    <div style={{ flex: 1 }}>
      <Dropdown label="Committee chair" name="chair_id" callback={handleChange} value={assignment.chair_id} />
      <Dropdown label="Committee member" name="member1_id" callback={handleChange} value={assignment.member1_id} />
      <Dropdown label="Committee member" name="member2_id" callback={handleChange} value={assignment.member2_id} />
      <Dropdown label="Committee member" name="member3_id" callback={handleChange} value={assignment.member3_id} />
      <Dropdown label="Committee member" name="member4_id" callback={handleChange} value={assignment.member4_id} />
      <Dropdown label="Committee member" name="member5_id" callback={handleChange} value={assignment.member5_id} />
    </div>
  )

  const FinalReviewer = () => (
    <div style={{ flex: 1 }}>
      <Dropdown label="Final Reviewer" name="branch_final_id" callback={handleChange} value={assignment.branch_final_id} />
    </div>
  )

  return (
    <div className="container">
      <div className="row">

        <div className="col d-flex px-3 pb-3" style={reviewPhase === REVIEW_PHASE.INITIAL ? selectedStyle : null}>
          <div style={{ flex: 1 }}>
            <InitialReviewer />
            <div className="d-flex justify-content-center p-3">
              <Submit
                title="Bypass Initial Review 	»"
                callback={handleBypassInitialReview}
              />
            </div>
          </div>
        </div>

        <div className="col d-flex px-3 pb-3" style={reviewPhase === REVIEW_PHASE.COMMITTEE ? selectedStyle : null}>
          <CommitteeReviewers />
        </div>

        <div className="col d-flex px-3 pb-3" style={reviewPhase === REVIEW_PHASE.FINAL ? selectedStyle : null}>
          <FinalReviewer />
        </div>

      </div>

      <div className="row">
        <div>
          <Submit callback={handleSubmit} />
        </div>
      </div>

    </div>
  )
}