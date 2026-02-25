# frozen_string_literal: true

require 'test_helper'

class AssignReviewersToDocumentTest < ActiveSupport::TestCase
  test "should assign 'final_reviewer' for fast_track review" do
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id)
    assert AssignReviewersToDocument.new(assignment).call,  ' fast track assignment failed'
    users = User.with_role(:branch_final, documents(:one))
    assert_equal users.count, 1, 'only one final reviewer should have been assigned'
    assert_equal users.first.email, 'branch_mgmt@gmail.com', 'final branch reviewer not assigned to document'
  end

  test "should assign 'reviewers' for full_review" do
    assignment = Assignment.new(doc_id: documents(:three).id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                member2_id: users(:member2).id,
                                branch_final_id: users(:branch_final).id)
    assert AssignReviewersToDocument.new(assignment).call, 'full review assignment failed'
    users = User.with_role(:branch_first, documents(:three))
    assert_equal users.count, 1, 'only one first reviewer should have been assigned'
    assert_equal users.first.email, 'branch_first@gmail.com', 'final branch reviewer not assigned to document'
    users = User.with_role(:branch_final, documents(:three))
    assert_equal users.count, 1, 'only one final reviewer should have been assigned'
    assert_equal users.first.email, 'branch_mgmt@gmail.com', 'final branch reviewer not assigned to document'
    users = User.with_role(:chair_reviewer, documents(:three))
    assert_equal users.count, 1, 'only one chair should have been assigned'
    assert_equal users.first.email, 'chair@gmail.com', 'chair reviewer not assigned to document'
    users = User.with_role(:member_reviewer, documents(:three))
    assert_equal users.count, 2, 'two committee members should have been assigned'
    assert users.pluck(:email).include?('member1@gmail.com'), 'committee member 1 not assigned to document'
    assert users.pluck(:email).include?('member2@gmail.com'), 'committee member 2 not assigned to document'
    # should be able to add new assignments to document that has already been assigned reviewers
    # in this test, a third committee member is added
    assignment = Assignment.new(doc_id: documents(:three).id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                member2_id: users(:member2).id,
                                member3_id: users(:one).id,
                                branch_final_id: users(:branch_final).id)
    assert AssignReviewersToDocument.new(assignment).call, 'update of assignment failed'
    users = User.with_role(:member_reviewer, documents(:three))
    assert_equal users.count, 3, 'three committee members should be assigned'
    assert users.pluck(:email).include?('member1@gmail.com'), 'committee member 1 not assigned to document'
    assert users.pluck(:email).include?('member2@gmail.com'), 'committee member 2 not assigned to document'
    assert users.pluck(:email).include?('composites_leader1@nasa.gov'), 'committee member 3 not assigned to document'
    # should be able to delete assignments from document that has already been assigned reviewers
    # in this test, the first reviewer is removed
    assignment = Assignment.new(doc_id: documents(:three).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                member2_id: users(:member2).id,
                                member3_id: users(:one).id,
                                branch_final_id: users(:branch_final).id)
    assert AssignReviewersToDocument.new(assignment).call, 'deletion of first reviewer failed'
    users = User.with_role(:branch_first, documents(:three))
    assert_equal users.count, 0, 'no first reviewer should be assigned'
    # should be able to change user who is assigned role in document's review
    # in this test, the final reviewer is changed from users(:branch_final) to users(:two)
    assignment = Assignment.new(doc_id: documents(:three).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                member2_id: users(:member2).id,
                                member3_id: users(:one).id,
                                branch_final_id: users(:two).id)
    assert AssignReviewersToDocument.new(assignment).call, 'changing user assigned as branch final failed'
    users = User.with_role(:branch_final, documents(:three))
    assert_equal users.count, 1, 'only one final reviewer should be assigned'
    assert_equal users.first.email, 'composites_leader2@nasa.gov', 'users(:two) not assigned to document'
  end
end
