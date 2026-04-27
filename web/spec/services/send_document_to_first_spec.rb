# frozen_string_literal: true

require 'rails_helper'

RSpec.describe SendDocumentToFirst, type: :model do
  def sent_to_first?(doc)
    doc.events.pluck(:e_type).include?('sent_to_branch_1st')
  end

  it 'chair reviewer should be able to send radiation document to 1st review' do
    doc = documents(:srg)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:srg_mgmt).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(SendDocumentToFirst.new(doc, :chair_reviewer).call).to eq(
      'The SRG mgmt reviewer, srg_mgmt, was notified that the document is ready for review.'
    )
    expect(doc.status_DS_REVIEWERS_APPROVED?).to be_truthy
    expect(sent_to_first?(doc)).to be_truthy
  end

  it 'should be able to send newly submitted document to 1st review' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    expect(SendDocumentToFirst.new(doc).call).to eq(
      'The first reviewer, 1st_reviewer, was notified that the document is ready for review.'
    )
    expect(doc.status_DS_REVIEWERS_ASSIGNED?).to be_truthy
    expect(sent_to_first?(doc)).to be_truthy
  end
end
