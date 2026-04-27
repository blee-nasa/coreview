# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Assignment, type: :model do
  it 'can assign reviewers to document' do
    assignment = Assignment.new
    assignment.doc_id = documents(:new_submission).id
    assignment.corr_author_id = documents(:new_submission).user.id
    assignment.branch_first_id = users(:branch_first).id
    assignment.chair_id = users(:chair).id
    assignment.branch_final_id = users(:branch_final).id
    assignment.member1_id = users(:member1).id
    assignment.member1_id = users(:member2).id
    expect(assignment).to be_truthy
  end

  it 'should have final reviewer' do
    assignment = Assignment.new
    assignment.doc_id = documents(:new_submission).id
    assignment.corr_author_id = documents(:new_submission).user.id
    expect(assignment).not_to be_valid
    assignment.branch_final_id = users(:branch_final).id
    expect(assignment).to be_valid
  end

  it 'should not have malformed committee' do
    assignment = Assignment.new
    assignment.doc_id = documents(:new_submission).id
    assignment.corr_author_id = documents(:new_submission).user.id
    assignment.branch_final_id = users(:branch_final).id
    assignment.member1_id = users(:member1).id
    assignment.member2_id = users(:member2).id
    expect(assignment).not_to be_valid
    assignment.chair_id = users(:chair).id
    expect(assignment).to be_valid
    assignment.member3_id = users(:chair).id
    expect(assignment).not_to be_valid
    assignment.member3_id = users(:chair).id = assignment.corr_author_id
    expect(assignment).not_to be_valid
    assignment.member3_id = assignment.corr_author_id
    expect(assignment).not_to be_valid
    assignment.member3_id = users(:one).id
    expect(assignment).to be_valid
  end

  it 'should not assign author as reviewer' do
    assignment = Assignment.new
    assignment.doc_id = documents(:new_submission).id
    assignment.corr_author_id = documents(:new_submission).user.id
    assignment.branch_final_id = assignment.corr_author_id
    expect(assignment).not_to be_valid
    assignment.branch_final_id = users(:branch_final).id
    expect(assignment).to be_valid
    assignment.branch_first_id = assignment.corr_author_id
    expect(assignment).not_to be_valid
  end
end
