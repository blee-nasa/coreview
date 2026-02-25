# frozen_string_literal: true

require 'test_helper'

class SendDocumentToFirstTest < ActiveSupport::TestCase
  def sent_to_first?(doc)
    doc.events.pluck(:e_type).include?('sent_to_branch_1st')
  end

  test 'chair reviewer should be able to send radiation document to 1st review' do
    doc = documents(:srg)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:srg_mgmt).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal SendDocumentToFirst.new(doc, :chair_reviewer).call,
                 'The SRG mgmt reviewer, srg_mgmt, was notified that the document is ready for review.'
    assert doc.status_DS_REVIEWERS_APPROVED?, 'status not updated after doc sent from committee to srg mgmt first'
    assert sent_to_first?(doc), 'events not updated after from committee to srg mgmt first'
  end

  test 'should be able to send newly submitted document to 1st review' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal SendDocumentToFirst.new(doc).call,
                 'The first reviewer, 1st_reviewer, was notified that the document is ready for review.'
    assert doc.status_DS_REVIEWERS_ASSIGNED?, 'status not updated after doc sent from committee to srg mgmt first'
    assert sent_to_first?(doc), 'events not updated after from committee to srg mgmt first'
  end
end
