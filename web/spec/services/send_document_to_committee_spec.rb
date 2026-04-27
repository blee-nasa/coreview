# frozen_string_literal: true

require 'rails_helper'

RSpec.describe SendDocumentToCommittee, type: :model do
  def sent_to_committee?(doc)
    doc.events.pluck(:e_type).include?('sent_to_committee')
  end

  it 'branch_first reviewer sends document to committee when 1st review is complete' do
    doc = documents(:in_first_review)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(SendDocumentToCommittee.new(doc, :branch_first).call).to eq(
      'The chair person, Joe_Blow, and  committee members (if any) were notified that the document is ready for review.'
    )
    expect(doc.status_DS_FIRST_BRANCH_REV_ENDED?).to be_truthy
    expect(sent_to_committee?(doc)).to be_truthy
  end

  it 'branch mgmt sends document to committee without first review' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(SendDocumentToCommittee.new(doc).call).to eq(
      'The chair person, Joe_Blow, and  committee members (if any) were notified that the document is ready for review.'
    )
    expect(doc.status_DS_REVIEWERS_ASSIGNED?).to be_truthy
    expect(sent_to_committee?(doc)).to be_truthy
  end

  it 'radiation doc sent to committee before first review' do
    doc = documents(:srg)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(SendDocumentToCommittee.new(doc).call).to eq(
      'The chair person, Joe_Blow, and  committee members (if any) were notified that the document is ready for review.'
    )
    expect(doc.status_DS_REVIEWERS_ASSIGNED?).to be_truthy
    expect(sent_to_committee?(doc)).to be_truthy
  end
end
