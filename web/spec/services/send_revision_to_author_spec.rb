# frozen_string_literal: true

require 'rails_helper'

RSpec.describe SendRevisionToAuthor, type: :model do
  def new_af(doc)
    attachedfile = AttachedFile.new
    attachedfile.document = doc
    attachedfile.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attachedfile.save
  end

  it 'reviewer sends revision to author' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call

    NotifyAssignees.new(doc).call
    new_af(doc)
    expect(SendRevisionToAuthor.new(doc.attached_files.last, doc, users(:branch_first)).call).to eq(
      'Your revision was sent to the corresponding author (author)'
    )
    expect(doc.events.last.e_type).to eq('branch_1st_returned_to_author')

    ApproveDocument.new(doc).call
    new_af(doc)
    expect(SendRevisionToAuthor.new(doc.attached_files.last, doc, users(:chair)).call).to eq(
      'Your revision was sent to the corresponding author (author)'
    )
    expect(doc.events.last.e_type).to eq('committee_returned_to_author')

    ApproveDocument.new(doc).call
    new_af(doc)
    expect(SendRevisionToAuthor.new(doc.attached_files.last, doc, users(:branch_final)).call).to eq(
      'Your revision was sent to the corresponding author (author)'
    )
    expect(doc.events.last.e_type).to eq('branch_final_returned_to_author')
  end
end
