# frozen_string_literal: true

require 'rails_helper'

RSpec.describe DocumentStatus, type: :model do
  it "displays status as 'FastTrack' when only branch final review" do
    doc = documents(:new_submission)
    SubmitDocument.new(doc, doc.user).call
    assignment = Assignment.new(doc_id: doc.id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call
    expect(DocumentStatus.new(doc).call).to eq('FastTrack')
    expect(DocumentStatus.new(doc, false).call).to eq('Fast-track branch final')
  end

  it "displays status as 'Completed' after final review ends" do
    doc = documents(:new_submission)
    SubmitDocument.new(doc, doc.user).call
    assignment = Assignment.new(doc_id: doc.id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call
    ApproveDocument.new(doc).call
    expect(DocumentStatus.new(doc).call).to eq('Completed')
    expect(DocumentStatus.new(doc, false).call).to eq('DDTR review ended')
  end

  it "displays status as 'Submitted' if document is assigned reviewers" do
    doc = documents(:new_submission)
    SubmitDocument.new(doc, doc.user).call
    expect(DocumentStatus.new(doc).call).to eq('Submitted')
    expect(DocumentStatus.new(doc, false).call).to eq('Submitted')
  end

  it 'displays status for document in-review [first, committee, final]' do
    doc = documents(:new_submission)
    SubmitDocument.new(doc, doc.user).call
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call
    expect(DocumentStatus.new(doc).call).to eq('First branch')
    expect(DocumentStatus.new(doc, false).call).to eq('First branch review')
    ApproveDocument.new(doc).call
    expect(DocumentStatus.new(doc).call).to eq('Committee')
    expect(DocumentStatus.new(doc, false).call).to eq('Editorial committee')
    ApproveDocument.new(doc).call
    expect(DocumentStatus.new(doc).call).to eq('Final branch')
    expect(DocumentStatus.new(doc, false).call).to eq('Final branch review')
  end

  it 'displays status for radiation document in-review [committee, srg_mgmt, final]' do
    doc = documents(:srg)
    SubmitDocument.new(doc, doc.user).call
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call
    expect(DocumentStatus.new(doc).call).to eq('SRG Committee')
    expect(DocumentStatus.new(doc, false).call).to eq('SRG Committee review')
    ApproveDocument.new(doc).call
    expect(DocumentStatus.new(doc).call).to eq('SRG mgmt')
    expect(DocumentStatus.new(doc, false).call).to eq('SRG mgmt review')
    ApproveDocument.new(doc).call
    expect(DocumentStatus.new(doc).call).to eq('Final branch')
    expect(DocumentStatus.new(doc, false).call).to eq('Final branch review')
  end
end
