# frozen_string_literal: true

require 'test_helper'

class SendRevisionToReviewerTest < ActiveSupport::TestCase
  def new_af(doc)
    attachedfile = AttachedFile.new
    attachedfile.document = doc
    attachedfile.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attachedfile.save
  end

  test 'AUTHOR SENDS REVISION TO REVIEWER' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call

    NotifyAssignees.new(doc).call # document sent to 1st review when reviewers are assigned
    new_af(doc)
    assert_equal SendRevisionToReviewer.new(doc.attached_files.last, doc).call,
                 'Your revision was sent to the first reviewer: 1st_reviewer'
    assert_equal doc.events.last.e_type, 'sent_to_branch_1st'

    ApproveDocument.new(doc).call # first-reviewer approves document & sends it to committee
    new_af(doc)
    assert_equal SendRevisionToReviewer.new(doc.attached_files.last, doc).call,
                 'Your revision was sent to the editorial committee: Joe_Blow and Dolly_Parton'
    assert_equal doc.events.last.e_type, 'sent_to_committee'

    ApproveDocument.new(doc).call # chair approves document & sends it to final review
    new_af(doc)
    assert_equal SendRevisionToReviewer.new(doc.attached_files.last, doc).call,
                 'Your revision was sent to the final branch reviewer: final_reviewer'
    assert_equal doc.events.last.e_type, 'sent_to_branch_final'
  end
end
