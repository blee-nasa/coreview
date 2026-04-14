# frozen_string_literal: true

require 'test_helper'

class ApproveDocumentTest < ActiveSupport::TestCase
  test '3 STAGE REVIEW: FIRST, COMMITTEE, FINAL' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call

    # Assignment sends document to first reviewer
    assert_equal NotifyAssignees.new(doc).call,
                 'The first reviewer, 1st_reviewer, was notified that the document is ready for review.'

    # First reviewer approves  document for committee review
    assert_equal ApproveDocument.new(doc).call,
                 'The chair person, Joe_Blow, and  committee members '\
                                  '(if any) were notified that the document is ready for review.',
                 'First reviewer did not approve document for committee review.'

    # chair approves  document for final review
    assert_equal ApproveDocument.new(doc).call,
                 'The final reviewer, final_reviewer, was notified that the document is ready for final review.',
                 'CHAIR REVIEWER did not approve document for final review.'
  end

  test '3 STAGE REVIEW OF RADIATION [COMMITTEE, SRG_MGMT, FINAL]' do
    doc = documents(:srg)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:srg_mgmt).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call

    # Assignment sends document to committee
    assert_equal NotifyAssignees.new(doc).call,
                 'The chair person, Joe_Blow, and  committee members (if any) were notified '\
                     'that the document is ready for review.'

    # Chair approves document for srg mgmt review
    assert_equal ApproveDocument.new(doc).call,
                 'The SRG mgmt reviewer, srg_mgmt, was notified that the document is ready for review.',
                 'SRG CHAIR did not approve radiation document for SRG MGMT review.'

    # Srg mgmt approves document for final branch review
    assert_equal ApproveDocument.new(doc).call,
                 'The final reviewer, final_reviewer, was notified that the document is ready for final review.',
                 'SRG MGMT REVIEWER did not approve radiation document for final review.'
  end

  test 'first reviewer sends document to final when no committee is assigned' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call

    # Assignment sends document to first reviewer
    assert_equal NotifyAssignees.new(doc).call,
                 'The first reviewer, 1st_reviewer, was notified that the document is ready for review.'

    # First reviewer approves document for final branch review when no committee is assigned
    assert_equal ApproveDocument.new(doc).call,
                 'The final reviewer, final_reviewer, was notified that the document is ready for final review.',
                 'FIRST REVIEWER did not approve radiation document for final review when no committee assigned.'
  end

  test 'chair sends radiation document to final when no SRG-mgmt reviewer is assigned' do
    doc = documents(:srg)
    assignment = Assignment.new(doc_id: doc.id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    # Assignment sends radiation document to committee
    assert_equal NotifyAssignees.new(doc).call,
                 'The chair person, Joe_Blow, and  committee members (if any) were notified '\
                     'that the document is ready for review.'
    # Chair approves radiation document for final branch review when no srg-mgmt reviewer is assigned
    assert_equal ApproveDocument.new(doc).call,
                 'The final reviewer, final_reviewer, was notified that the document is ready for final review.',
                 'FIRST REVIEWER did not approve radiation document for final review when no committee assigned.'
  end

  test 'final reviewer ends review' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    SendDocumentToFinal.new(doc, :undefined).call
    assert_equal ApproveDocument.new(doc).call,
                 "The corr. author (author) was notified that the review of 'Analysis of Crack Propagation' is complete.",
                 'Final reviewer unable to end review'
    assert doc.status_completed?, 'status not updated to indicate review is complete'
    assert doc.events.pluck(:e_type).include?('final_review_ends'),
           'events not updated after final reviewer ends the review'
  end
end
