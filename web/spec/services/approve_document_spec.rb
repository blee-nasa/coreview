# frozen_string_literal: true

require 'rails_helper'

RSpec.describe ApproveDocument, type: :model do
  it '3 STAGE REVIEW: FIRST, COMMITTEE, FINAL' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call

    expect(NotifyAssignees.new(doc).call).to eq(
      'The first reviewer, 1st_reviewer, was notified that the document is ready for review.'
    )
    expect(ApproveDocument.new(doc).call).to eq(
      'The chair person, Joe_Blow, and  committee members (if any) were notified that the document is ready for review.'
    )
    expect(ApproveDocument.new(doc).call).to eq(
      'The final reviewer, final_reviewer, was notified that the document is ready for final review.'
    )
  end

  it '3 STAGE REVIEW OF RADIATION [COMMITTEE, SRG_MGMT, FINAL]' do
    doc = documents(:srg)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:srg_mgmt).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call

    expect(NotifyAssignees.new(doc).call).to eq(
      'The chair person, Joe_Blow, and  committee members (if any) were notified that the document is ready for review.'
    )
    expect(ApproveDocument.new(doc).call).to eq(
      'The SRG mgmt reviewer, srg_mgmt, was notified that the document is ready for review.'
    )
    expect(ApproveDocument.new(doc).call).to eq(
      'The final reviewer, final_reviewer, was notified that the document is ready for final review.'
    )
  end

  it 'first reviewer sends document to final when no committee is assigned' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call

    expect(NotifyAssignees.new(doc).call).to eq(
      'The first reviewer, 1st_reviewer, was notified that the document is ready for review.'
    )
    expect(ApproveDocument.new(doc).call).to eq(
      'The final reviewer, final_reviewer, was notified that the document is ready for final review.'
    )
  end

  it 'chair sends radiation document to final when no SRG-mgmt reviewer is assigned' do
    doc = documents(:srg)
    assignment = Assignment.new(doc_id: doc.id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call

    expect(NotifyAssignees.new(doc).call).to eq(
      'The chair person, Joe_Blow, and  committee members (if any) were notified that the document is ready for review.'
    )
    expect(ApproveDocument.new(doc).call).to eq(
      'The final reviewer, final_reviewer, was notified that the document is ready for final review.'
    )
  end

  it 'final reviewer ends review' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    SendDocumentToFinal.new(doc, :undefined).call
    expect(ApproveDocument.new(doc).call).to eq(
      "The corr. author (author) was notified that the review of 'Analysis of Crack Propagation' is complete."
    )
    expect(doc.status_completed?).to be_truthy
    expect(doc.events.pluck(:e_type)).to include('final_review_ends')
  end
end
