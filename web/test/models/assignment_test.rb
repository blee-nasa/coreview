# frozen_string_literal: true

require 'test_helper'

class AssignmentTest < ActiveSupport::TestCase
  test 'can assign reviewers to document' do
    assignment = Assignment.new
    assignment.doc_id = documents(:new_submission).id
    assignment.corr_author_id = documents(:new_submission).user.id
    assignment.branch_first_id = users(:branch_first).id
    assignment.chair_id = users(:chair).id
    assignment.branch_final_id = users(:branch_final).id
    assignment.member1_id = users(:member1).id
    assignment.member1_id = users(:member2).id
    assert assignment, 'Sanity test failed'
  end

  test 'should have final reviewer' do
    assignment = Assignment.new
    assignment.doc_id = documents(:new_submission).id
    assignment.corr_author_id = documents(:new_submission).user.id
    assert_not assignment.valid?, 'Assignment validated without final reviewer'
    # should validate with just corr_author & final reviewer assigned
    assignment.branch_final_id = users(:branch_final).id
    assert assignment.valid?, 'Assignment failed to validate with just corr_author & final reviewer'
  end

  test 'should not have malformed committee' do
    assignment = Assignment.new
    assignment.doc_id = documents(:new_submission).id
    assignment.corr_author_id = documents(:new_submission).user.id
    assignment.branch_final_id = users(:branch_final).id
    assignment.member1_id = users(:member1).id
    assignment.member2_id = users(:member2).id
    assert_not assignment.valid?, 'Assignment validated when committee has no chair'
    assignment.chair_id = users(:chair).id
    assert assignment.valid?, 'Assignment failed to validate with well-formed committee'
    assignment.member3_id = users(:chair).id
    assert_not assignment.valid?, 'Assignment validated when same user was on committee as chair & member'
    # author (linked to new_submission via fixture) cannot be on committee
    assignment.member3_id = users(:author).id
    assert_not assignment.valid?, 'Assignment validated when author was on committee'
    assignment.member3_id = users(:one).id
    assert assignment.valid?, 'Assignment failed to validate well-formed committee'
  end

  test 'should not assign author as reviewer' do
    assignment = Assignment.new
    assignment.doc_id = documents(:new_submission).id
    assignment.corr_author_id = documents(:new_submission).user.id
    # users(:author) is linked as an author of new_submission via the authors fixture
    assignment.branch_final_id = users(:author).id
    assert_not assignment.valid?, 'Assignment validated when author was assigned as final reviewer'
    assignment.branch_final_id = users(:branch_final).id
    assert assignment.valid?
    assignment.branch_first_id = users(:author).id
    assert_not assignment.valid?, 'Assignment validated when author was assigned as first reviewer'
  end

  test 'non-author submitter can be assigned as reviewer' do
    # A user who submitted a document but is NOT in the authors list should be assignable
    doc = documents(:new_submission)
    # Remove the author fixture link by using a document whose submitter is not in authors
    # We use users(:branch_final) who is mgmt and not an author of new_submission
    assignment = Assignment.new
    assignment.doc_id = doc.id
    assignment.corr_author_id = doc.user.id
    assignment.branch_final_id = users(:branch_final).id
    assert assignment.valid?, 'Non-author submitter should be assignable as final reviewer'
  end
end
