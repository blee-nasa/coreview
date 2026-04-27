# frozen_string_literal: true

require 'rails_helper'

RSpec.describe SubmitDocument, type: :model do
  it 'author can submit a validated document' do
    doc = documents(:new_submission)
    expect(SubmitDocument.new(doc, doc.user).call).to be_truthy
    expect(doc.status_DS_SUBMITTED?).to be_truthy
    expect(doc.attached_files.first.label).to eq('Original submission')
    expect(doc.user.has_role?(:corr_author, doc)).to be_truthy
  end

  it 'author cannot submit an invalid document' do
    doc = Document.new
    doc.user = users(:author)
    expect(SubmitDocument.new(doc, doc.user).call).to be_falsy
    expect(doc.status_DS_SUBMITTED?).to be_falsy
    expect(doc.user.has_role?(:corr_author, doc)).to be_falsy
  end
end
