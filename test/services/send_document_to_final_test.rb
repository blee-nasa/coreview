# frozen_string_literal: true

require 'test_helper'

class SendDocumentToFinalTest < ActiveSupport::TestCase
  test 'FAST-TRACK  DOCUMENT SENT DIRECTLY TO FINAL REVIEW' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal SendDocumentToFinal.new(doc, :undefined).call,
                 'The final reviewer, final_reviewer, was notified that the document is ready for final review.'
    assert doc.status_DS_REVIEWERS_ASSIGNED?, 'status not updated after after fast-track to final'
    assert doc.sent_to_branch_final?, 'events not updated after fast-track to final'
  end

  test 'BRANCH_FIRST_REVIEWER SENDS DOCUMENT TO FINAL REVIEW' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal SendDocumentToFinal.new(doc, :branch_first).call,
                 'The final reviewer, final_reviewer, was notified that the document is ready for final review.'
    assert doc.status_DS_FIRST_BRANCH_REV_ENDED?, 'status not updated after 1st reviewer sends document to final'
    assert doc.sent_to_branch_final?, 'events not updated after 1st reviewer sends document to final'
  end

  test 'CHAIR PERSON SENDS DOCUMENT TO FINAL REVIEW' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal SendDocumentToFinal.new(doc, :chair_reviewer).call,
                 'The final reviewer, final_reviewer, was notified that the document is ready for final review.'
    assert doc.status_DS_REVIEWERS_APPROVED?, 'status not updated after chair reviewer sends document to final'
    assert doc.sent_to_branch_final?, 'events not updated after chair reviewer sends document to final'
  end

end
