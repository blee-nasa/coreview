import { fetchRails } from "../applicationService";

interface UpdateAssignmentsParams {
  documentId?: number;
  assignments: {
    [key: string]: string;
  };
}

export const REVIEW_PHASE = {
  INITIAL: "initial",
  COMMITTEE: "committee",
  FINAL: "final",
}

export const MESSAGES = {
  WARN_DESELECT_INITIAL_REVIEWER: "Leaving this value empty will bypass the first review phase when saved.",
  INVALID_FINAL_REVIEWER: "A final reviewer is required.",
  FIRST_REVIEW_ENDED: "First review has ended.",
  COMMITTEE_REVIEW_ENDED: "Editorial committee review has ended.",
}

export const ELEMENT_NAMES = {
  INITIAL: "branch_first_id",
  CHAIR: "chair_id",
  FINAL: "branch_final_id",
  MEMBER_1: "member1_id",
  MEMBER_2: "member2_id",
  MEMBER_3: "member3_id",
  MEMBER_4: "member4_id",
  MEMBER_5: "member5_id",
}

export const getCanReassignInitial = (reviewPhase: string) =>
  [
    REVIEW_PHASE.INITIAL,
  ].includes(reviewPhase);

export const getCanReassignCommittee = (reviewPhase: string) =>
  [
    REVIEW_PHASE.INITIAL,
    REVIEW_PHASE.COMMITTEE,
  ].includes(reviewPhase);

export const getCanReassignFinal = (reviewPhase: string) =>
  [
    REVIEW_PHASE.INITIAL,
    REVIEW_PHASE.COMMITTEE,
    REVIEW_PHASE.FINAL,
  ].includes(reviewPhase);

export const updateAssignments = async ({ documentId, assignments = {} }: UpdateAssignmentsParams) =>
  fetchRails(`/assignments/`, {
    "doc_id": documentId,
    ...assignments,
  });
