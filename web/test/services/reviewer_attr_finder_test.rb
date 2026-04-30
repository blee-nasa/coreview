# frozen_string_literal: true

require 'test_helper'

class ReviewerAttrFinderTest < ActiveSupport::TestCase
  test 'SHOULD RETURN EMAIL OR NAME OF REVIEWER & CORR_AUTHOR' do
    users(:author).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_final_id: users(:branch_final).id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal ReviewerAttrFinder.new(documents(:one), :corr_author, :name).call, 'author'
    assert_equal ReviewerAttrFinder.new(documents(:one), :corr_author, :email).call, 'author@gmail.com'
    assert_equal ReviewerAttrFinder.new(documents(:one), :branch_final, :name).call, 'final_reviewer'
    assert_equal ReviewerAttrFinder.new(documents(:one), :branch_final, :email).call, 'branch_mgmt@gmail.com'
    assert_equal ReviewerAttrFinder.new(documents(:one), :branch_first, :name).call, '1st_reviewer'
    assert_equal ReviewerAttrFinder.new(documents(:one), :branch_first, :email).call, 'branch_first@gmail.com'
    assert_equal ReviewerAttrFinder.new(documents(:one), :chair_reviewer, :name).call, 'Joe_Blow'
    assert_equal ReviewerAttrFinder.new(documents(:one), :chair_reviewer, :email).call, 'chair@gmail.com'
    assert_equal ReviewerAttrFinder.new(documents(:one), :member_reviewer, :name).call, 'Dolly_Parton'
    assert_equal ReviewerAttrFinder.new(documents(:one), :member_reviewer, :email).call, 'member1@gmail.com'
    # Committee member attributes are returned in an array if there are more than one member
    users(:member2).add_role :member_reviewer, documents(:one)
    assert_equal ReviewerAttrFinder.new(documents(:one), :member_reviewer, :name).call,
                 ['Dolly_Parton', 'Janis_Joplin']
  end
  test 'SHOULD RETURN NIL IF NO ONE ASSIGNED TO ROLE' do
    users(:author).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_final_id: users(:branch_final).id)
    assert_not ReviewerAttrFinder.new(documents(:one), :member_reviewer, :name).call
    assert_not ReviewerAttrFinder.new(documents(:one), :member_reviewer, :email).call
    assert_not ReviewerAttrFinder.new(documents(:one), :branch_first, :name).call
    assert_not ReviewerAttrFinder.new(documents(:one), :branch_first, :email).call
  end
end
