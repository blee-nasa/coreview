import { fetchRails } from "@utils";

interface UpdateAssignmentsParams {
  documentId: number;
  assignments: {
    [key: string]: string;
  };
}


export class AssignmentsService {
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

  static ELEMENT_NAMES = {
    INITIAL: "branch_first_id",
    CHAIR: "chair_id",
    FINAL: "branch_final_id",
    MEMBER_1: "member1_id",
    MEMBER_2: "member2_id",
    MEMBER_3: "member3_id",
    MEMBER_4: "member4_id",
    MEMBER_5: "member5_id",
  }

  static getCanReassignInitial = (reviewPhase: string) =>
    [
      this.REVIEW_PHASE.INITIAL,
    ].includes(reviewPhase);

  static getCanReassignCommittee = (reviewPhase: string) =>
    [
      this.REVIEW_PHASE.INITIAL,
      this.REVIEW_PHASE.COMMITTEE,
    ].includes(reviewPhase);

  static getCanReassignFinal = (reviewPhase: string) =>
    [
      this.REVIEW_PHASE.INITIAL,
      this.REVIEW_PHASE.COMMITTEE,
      this.REVIEW_PHASE.FINAL,
    ].includes(reviewPhase);

  static updateAssignments = async ({ documentId, assignments = {} }: UpdateAssignmentsParams) =>
    fetchRails(`/assignments/`, {
      "doc_id": documentId,
      ...assignments,
    });

}
