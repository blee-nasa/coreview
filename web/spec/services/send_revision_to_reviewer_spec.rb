# frozen_string_literal: true

require 'rails_helper'

RSpec.describe SendRevisionToReviewer, type: :model do
  def new_af(doc)
    attachedfile = AttachedFile.new
    attachedfile.document = doc
    attachedfile.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attachedfile.save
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
    expect(SendRevisionToReviewer.new(doc.attached_files.last, doc).call).to eq(
      'Your revision was sent to the first reviewer: 1st_reviewer'
    )
    expect(doc.events.last.e_type).to eq('sent_to_branch_1st')

    ApproveDocument.new(doc).call
    new_af(doc)
    expect(SendRevisionToReviewer.new(doc.attached_files.last, doc).call).to eq(
      'Your revision was sent to the editorial committee: Joe_Blow and Dolly_Parton'
    )
    expect(doc.events.last.e_type).to eq('sent_to_committee')

    ApproveDocument.new(doc).call
    new_af(doc)
    expect(SendRevisionToReviewer.new(doc.attached_files.last, doc).call).to eq(
      'Your revision was sent to the final branch reviewer: final_reviewer'
    )
    expect(doc.events.last.e_type).to eq('sent_to_branch_final')
  end
end
