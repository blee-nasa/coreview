class AssignmentsService {
  static REVIEW_PHASE = {
    INITIAL: "initial",
    COMMITTEE: "committee",
    FINAL: "final",
  }

  static MESSAGES = {
    WARN_DESELECT_INITIAL_REVIEWER: "Leaving this value empty will bypass the first review phase when saved.",
    INVALID_FINAL_REVIEWER: "A final reviewer is required.",
    FIRST_REVIEW_ENDED: "First review has ended.",
    COMMITTEE_REVIEW_ENDED: "Editorial committee review has ended.",
  }

  static getCanReassignInitial = reviewPhase =>
    [
      this.REVIEW_PHASE.INITIAL,
    ].includes(reviewPhase);

  static getCanReassignCommittee = reviewPhase =>
    [
      this.REVIEW_PHASE.INITIAL,
      this.REVIEW_PHASE.COMMITTEE,
    ].includes(reviewPhase);

  static getCanReassignFinal = reviewPhase =>
    [
      this.REVIEW_PHASE.INITIAL,
      this.REVIEW_PHASE.COMMITTEE,
      this.REVIEW_PHASE.FINAL,
    ].includes(reviewPhase);

  static updateAssignments = async ({ documentId, assignments = {} }) =>
    await fetchRails(`/assignments/`, {
      "doc_id": documentId,
      ...assignments,
    })

}
