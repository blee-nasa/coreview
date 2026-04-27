# frozen_string_literal: true

require 'rails_helper'

RSpec.describe NotifyAssignees, type: :model do
  it 'starts with branch final review when fast track review' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(NotifyAssignees.new(documents(:one)).call).to eq(
      'The final reviewer, final_reviewer, was notified that the document is ready for final review.'
    )
  end

  it 'notifies all reviewers when assignments are changed' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(documents(:one)).call
    Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:two).id)
    expect(NotifyAssignees.new(documents(:one)).call).to eq('Reviewers notified of changed assignments')
  end

  it 'starts with branch first when document is assigned 3-stage review [first, committee, final]' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(NotifyAssignees.new(documents(:one)).call).to eq(
      'The first reviewer, 1st_reviewer, was notified that the document is ready for review.'
    )
  end

  it 'starts with branch first when document is assigned 2-stage review [first, final]' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(NotifyAssignees.new(documents(:one)).call).to eq(
      'The first reviewer, 1st_reviewer, was notified that the document is ready for review.'
    )
  end

  it 'starts with committee when document is assigned 2-stage review [committee, final]' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id,
                                chair_id: users(:chair).id)
    AssignReviewersToDocument.new(assignment).call
    expect(NotifyAssignees.new(documents(:one)).call).to eq(
      'The chair person, Joe_Blow, and  committee members (if any) were notified that the document is ready for review.'
    )
  end

  it 'starts with SRG committee when radiation doc is assigned 3-stage review [committee, srg_mgmt, final]' do
    users(:two).add_role :corr_author, documents(:srg)
    assignment = Assignment.new(doc_id: documents(:srg).id, branch_first_id: users(:srg_mgmt).id,
                                chair_id: users(:chair).id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(NotifyAssignees.new(documents(:srg)).call).to eq(
      'The chair person, Joe_Blow, and  committee members (if any) were notified that the document is ready for review.'
    )
  end

  it 'starts with SRG committee when radiation doc has 2-stage review [committee, final]' do
    users(:two).add_role :corr_author, documents(:srg)
    assignment = Assignment.new(doc_id: documents(:srg).id, branch_first_id: users(:srg_mgmt).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(NotifyAssignees.new(documents(:srg)).call).to eq(
      'The SRG mgmt reviewer, srg_mgmt, was notified that the document is ready for review.'
    )
  end

  it 'starts with SRG mgmt review when radiation doc has 2-stage review [srg_mgmt, final]' do
    users(:two).add_role :corr_author, documents(:srg)
    assignment = Assignment.new(doc_id: documents(:srg).id, branch_first_id: users(:srg_mgmt).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(NotifyAssignees.new(documents(:srg)).call).to eq(
      'The SRG mgmt reviewer, srg_mgmt, was notified that the document is ready for review.'
    )
  end

  it 'routes directly to final when only a final reviewer is assigned regardless of role insertion order' do
    users(:branch_final).add_role :branch_final, documents(:one)
    users(:one).add_role :corr_author, documents(:one)
    expect(NotifyAssignees.new(documents(:one)).call).to eq(
      'The final reviewer, final_reviewer, was notified that the document is ready for final review.'
    )
  end

  it 'sets first-branch-ended status when starting committee review without a first reviewer' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(documents(:one)).call
    expect(documents(:one).reload.status_DS_FIRST_BRANCH_REV_ENDED?).to be_truthy
  end

  it 'advances to committee when first reviewer is removed during reassignment' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(documents(:one)).call
    reassignment = Assignment.new(doc_id: documents(:one).id,
                                  chair_id: users(:chair).id,
                                  branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(reassignment).call
    NotifyAssignees.new(documents(:one).reload).call
    expect(documents(:one).reload.status_DS_FIRST_BRANCH_REV_ENDED?).to be_truthy
  end

  it 'advances to final when first reviewer is removed and no committee during reassignment' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(documents(:one)).call
    reassignment = Assignment.new(doc_id: documents(:one).id,
                                  branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(reassignment).call
    NotifyAssignees.new(documents(:one).reload).call
    expect(documents(:one).reload.sent_to_branch_final?).to be_truthy
  end
end
