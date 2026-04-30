# frozen_string_literal: true

require 'test_helper'

class DocumentStatusTest < ActiveSupport::TestCase
  test "DISPLAY STATUS AS 'FastTrack' WHEN ONLY BRANCH FINAL REVIEW" do
    doc = documents(:new_submission)
    SubmitDocument.new(doc, doc.user).call
    assignment = Assignment.new(doc_id: doc.id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call # Fast-track assignment to Final Review
    assert_equal DocumentStatus.new(doc).call, 'FastTrack'
    assert_equal DocumentStatus.new(doc, false).call, 'Fast-track branch final'
  end

  test "DISPLAY STATUS AS 'Completed' AFTER FINAL REVIEW ENDS" do
    doc = documents(:new_submission)
    SubmitDocument.new(doc, doc.user).call
    assignment = Assignment.new(doc_id: doc.id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call # Fast-track assignment to Final Review
    ApproveDocument.new(doc).call # Final reviewer approves document
    assert_equal DocumentStatus.new(doc).call, 'Completed'
    assert_equal DocumentStatus.new(doc, false).call, 'DDTR review ended'
  end

  test "DISPLAY STATUS AS 'Submitted' IF DOCUMENT IS ASSIGNED REVIEWERS" do
    doc = documents(:new_submission)
    SubmitDocument.new(doc, doc.user).call
    assert_equal DocumentStatus.new(doc).call, 'Submitted'
    assert_equal DocumentStatus.new(doc, false).call, 'Submitted'
  end

  test 'displays status for document in-review [first, committee, final]' do
    doc = documents(:new_submission)
    SubmitDocument.new(doc, doc.user).call
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call # Assignment sends document to first review
    assert_equal DocumentStatus.new(doc).call, 'First branch'
    assert_equal DocumentStatus.new(doc, false).call, 'First branch review'
    ApproveDocument.new(doc).call  # First reviewer approves document & sends it to committee
    assert_equal DocumentStatus.new(doc).call, 'Committee'
    assert_equal DocumentStatus.new(doc, false).call, 'Editorial committee'
    ApproveDocument.new(doc).call  # Chair approves document & sends it to final
    assert_equal DocumentStatus.new(doc).call, 'Final branch'
    assert_equal DocumentStatus.new(doc, false).call, 'Final branch review'
  end

  test 'displays status for radiation document in-review [committee, srg_mgmt, final]' do
    doc = documents(:srg)
    SubmitDocument.new(doc, doc.user).call
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call # Assignment sends document to committee
    assert_equal DocumentStatus.new(doc).call, 'SRG Committee'
    assert_equal DocumentStatus.new(doc, false).call, 'SRG Committee review'
    ApproveDocument.new(doc).call  # Chair approves document & sends it to srg_mgmt review
    assert_equal DocumentStatus.new(doc).call, 'SRG mgmt'
    assert_equal DocumentStatus.new(doc, false).call, 'SRG mgmt review'
    ApproveDocument.new(doc).call  # SRG mgmt approves document & sends it to final
    assert_equal DocumentStatus.new(doc).call, 'Final branch'
    assert_equal DocumentStatus.new(doc, false).call, 'Final branch review'
  end
end
