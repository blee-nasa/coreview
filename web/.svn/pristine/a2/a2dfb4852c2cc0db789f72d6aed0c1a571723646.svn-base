# frozen_string_literal: true

require 'test_helper'

class SendRevisionToAuthorTest < ActiveSupport::TestCase
  def new_af(doc)
    attachedfile = AttachedFile.new
    attachedfile.document = doc
    attachedfile.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attachedfile.save
  end

  test 'REVIEWER SENDS REVISION TO AUTHOR' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call

    NotifyAssignees.new(doc).call # document sent to 1st review when reviewers are assigned
    new_af(doc)
    assert_equal SendRevisionToAuthor.new(doc.attached_files.last, doc, users(:branch_first)).call,
                 'Your revision was sent to the corresponding author (author)'
    assert_equal doc.events.last.e_type, 'branch_1st_returned_to_author'

    ApproveDocument.new(doc).call # first-reviewer approves document & sends it to committee
    new_af(doc)
    assert_equal SendRevisionToAuthor.new(doc.attached_files.last, doc, users(:chair)).call,
                 'Your revision was sent to the corresponding author (author)'
    assert_equal doc.events.last.e_type, 'committee_returned_to_author'

    ApproveDocument.new(doc).call # chair approves document & sends it to final review
    new_af(doc)
    assert_equal SendRevisionToAuthor.new(doc.attached_files.last, doc, users(:branch_final)).call,
                 'Your revision was sent to the corresponding author (author)'
    assert_equal doc.events.last.e_type, 'branch_final_returned_to_author'
  end
end
