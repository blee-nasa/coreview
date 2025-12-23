# frozen_string_literal: true

require 'test_helper'

class SendDocumentToCommitteeTest < ActiveSupport::TestCase

  def sent_to_committee?(doc)
    doc.events.pluck(:e_type).include?('sent_to_committee')
  end

  test 'BRANCH_FIRST REVIEWER SENDS DOCUMENT TO COMMITTEE WHEN 1ST REVIEW IS COMPLETE' do
    doc = documents(:in_first_review)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal SendDocumentToCommittee.new(doc, :branch_first).call,
                 'The chair person, Joe_Blow, and  committee members '\
                     '(if any) were notified that the document is ready for review.'
    assert doc.status_DS_FIRST_BRANCH_REV_ENDED?,'status not updated after doc sent from first review to committee'
    assert sent_to_committee?(doc), 'events not updated after doc sent from first review to committee'
  end

  test 'BRANCH MGMT SENDS DOCUMENT TO COMMITTEE WITHOUT FIRST REVIEW' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal SendDocumentToCommittee.new(doc).call,
                 'The chair person, Joe_Blow, and  committee members '\
                     '(if any) were notified that the document is ready for review.'
    assert doc.status_DS_REVIEWERS_ASSIGNED?,'status not updated after doc sent directly from assignment to committee'
    assert sent_to_committee?(doc), 'events not updated after doc sent from first review to committee'
  end

  test 'RADIATION DOC SENT TO COMMITTEE BEFORE FIRST REVIEW' do
    doc = documents(:srg)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal SendDocumentToCommittee.new(doc).call,
                 'The chair person, Joe_Blow, and  committee members '\
                     '(if any) were notified that the document is ready for review.'
    assert doc.status_DS_REVIEWERS_ASSIGNED?,'status not updated after doc sent directly from assignment to committee'
    assert sent_to_committee?(doc), 'events not updated after doc sent from first review to committee'
  end
end
