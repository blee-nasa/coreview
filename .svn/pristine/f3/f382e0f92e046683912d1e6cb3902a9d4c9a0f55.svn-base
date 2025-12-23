# frozen_string_literal: true

require 'test_helper'

class ReviewerNamesTest < ActiveSupport::TestCase
  test 'RETURNS HASH CONTAINING NAMES OF REVIEWERS WHO ARE ASSIGNED TO DOCUMENT' do
    users(:author).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_final_id: users(:branch_final).id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id, member2_id: users(:member2).id)
    AssignReviewersToDocument.new(assignment).call
    hsh = ReviewerNames.new(documents(:one)).call
    assert_equal hsh['branch_final'], ['final_reviewer']
    assert_equal hsh['branch_first'], ['1st_reviewer']
    assert_equal hsh['chair_reviewer'], ['Joe_Blow']
    assert_equal hsh['member_reviewer'], %w[Dolly_Parton Janis_Joplin]
  end
  test 'NO KEY IN HASH IF ROLE IS UNASSIGNED' do
    users(:author).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    hsh = ReviewerNames.new(documents(:one)).call
    assert hsh.key?('branch_final')
    assert_not hsh.key?('branch_first')
    assert_not hsh.key?('chair_reviewer')
    assert_not hsh.key?('member_reviewer')
  end
end
