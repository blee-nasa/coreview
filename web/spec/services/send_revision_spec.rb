# frozen_string_literal: true

require 'rails_helper'

RSpec.describe SendRevision, type: :model do
  def new_af(doc)
    attached_file = AttachedFile.new
    attached_file.document = doc
    attached_file.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attached_file.save
  end

  it 'author uploads revision before reviewers are assigned to document' do
    doc = documents(:new_submission)
    SubmitDocument.new(doc, doc.user).call
    expect(SendRevision.new(doc.attached_files.last, doc, doc.user).call).to eq('Your revision is submitted')
  end

  it 'author sends revision to reviewer' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call
    new_af(doc)
    expect(SendRevision.new(doc.attached_files.last, doc, doc.user).call).to eq(
      'Your revision was sent to the first reviewer: 1st_reviewer'
    )
    ApproveDocument.new(doc).call
    new_af(doc)
    expect(SendRevision.new(doc.attached_files.last, doc, doc.user).call).to eq(
      'Your revision was sent to the editorial committee: Joe_Blow and Dolly_Parton'
    )
    ApproveDocument.new(doc).call
    new_af(doc)
    expect(SendRevision.new(doc.attached_files.last, doc, doc.user).call).to eq(
      'Your revision was sent to the final branch reviewer: final_reviewer'
    )
    ApproveDocument.new(doc).call
    expect(SendRevision.new(doc.attached_files.last, doc, doc.user).call).to eq(
      'Error: document cannot be revised once its review is ended.'
    )
  end

  it 'reviewer sends revision to author' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call
    new_af(doc)
    expect(SendRevision.new(doc.attached_files.last, doc, users(:branch_first)).call).to eq(
      'Your revision was sent to the corresponding author (author)'
    )
    ApproveDocument.new(doc).call
    new_af(doc)
    expect(SendRevision.new(doc.attached_files.last, doc, users(:chair)).call).to eq(
      'Your revision was sent to the corresponding author (author)'
    )
    ApproveDocument.new(doc).call
    new_af(doc)
    expect(SendRevision.new(doc.attached_files.last, doc, users(:chair)).call).to eq(
      'Your revision was sent to the corresponding author (author)'
    )
    ApproveDocument.new(doc).call
    new_af(doc)
    expect(SendRevision.new(doc.attached_files.last, doc, doc.user).call).to eq(
      'Error: document cannot be revised once its review is ended.'
    )
  end
end
