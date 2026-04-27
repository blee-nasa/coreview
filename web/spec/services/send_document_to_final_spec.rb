# frozen_string_literal: true

require 'rails_helper'

RSpec.describe SendDocumentToFinal, type: :model do
  it 'fast-track document sent directly to final review' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(SendDocumentToFinal.new(doc, :undefined).call).to eq(
      'The final reviewer, final_reviewer, was notified that the document is ready for final review.'
    )
    expect(doc.status_DS_REVIEWERS_ASSIGNED?).to be_truthy
    expect(doc.sent_to_branch_final?).to be_truthy
  end

  it 'branch_first_reviewer sends document to final review' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(SendDocumentToFinal.new(doc, :branch_first).call).to eq(
      'The final reviewer, final_reviewer, was notified that the document is ready for final review.'
    )
    expect(doc.status_DS_FIRST_BRANCH_REV_ENDED?).to be_truthy
    expect(doc.sent_to_branch_final?).to be_truthy
  end

  it 'chair person sends document to final review' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(SendDocumentToFinal.new(doc, :chair_reviewer).call).to eq(
      'The final reviewer, final_reviewer, was notified that the document is ready for final review.'
    )
    expect(doc.status_DS_REVIEWERS_APPROVED?).to be_truthy
    expect(doc.sent_to_branch_final?).to be_truthy
  end
end
