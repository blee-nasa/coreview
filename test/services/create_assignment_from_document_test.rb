# frozen_string_literal: true

require 'test_helper'

class CreateAssignmentFromDocumentTest < ActiveSupport::TestCase
  test 'should create assignment from document' do
    assignment1 = Assignment.new(doc_id: documents(:four).id,
                                 branch_first_id: users(:branch_first).id,
                                 chair_id: users(:chair).id,
                                 member1_id: users(:member1).id,
                                 member2_id: users(:member2).id,
                                 branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment1).call
    assignment2 = CreateAssignmentFromDocument.new(documents(:four)).call
    assert_equal assignment1.doc_id, assignment2.doc_id, 'doc_id of assignment1 and assignment2 not equal'
    assert_equal assignment1.branch_first_id, assignment2.branch_first_id,
                 'branch_first_id of assignment1 and assignment2 not equal'
    assert_equal assignment1.chair_id, assignment2.chair_id, 'chair_id of assignment1 and assignment2 not equal'
    assert_equal assignment1.member1_id, assignment2.member1_id, 'member1_id of assignment1 and assignment2 not equal'
    assert_equal assignment1.member2_id, assignment2.member2_id, 'member2_id of assignment1 and assignment2 not equal'
    assert_equal assignment1.branch_final_id, assignment2.branch_final_id,
                 'branch_final_id of assignment1 and assignment2 not equal'
  end
end
