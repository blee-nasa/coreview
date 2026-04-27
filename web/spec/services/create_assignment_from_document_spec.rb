# frozen_string_literal: true

require 'rails_helper'

RSpec.describe CreateAssignmentFromDocument, type: :model do
  it 'should create assignment from document' do
    assignment1 = Assignment.new(doc_id: documents(:four).id,
                                 branch_first_id: users(:branch_first).id,
                                 chair_id: users(:chair).id,
                                 member1_id: users(:member1).id,
                                 member2_id: users(:member2).id,
                                 branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment1).call
    assignment2 = CreateAssignmentFromDocument.new(documents(:four)).call
    expect(assignment2.doc_id).to eq(assignment1.doc_id)
    expect(assignment2.branch_first_id).to eq(assignment1.branch_first_id)
    expect(assignment2.chair_id).to eq(assignment1.chair_id)
    expect(assignment2.member1_id).to eq(assignment1.member1_id)
    expect(assignment2.member2_id).to eq(assignment1.member2_id)
    expect(assignment2.branch_final_id).to eq(assignment1.branch_final_id)
  end
end
