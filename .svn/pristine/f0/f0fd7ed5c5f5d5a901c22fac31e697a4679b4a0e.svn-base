# frozen_string_literal: true

require 'test_helper'

class SendRevisionTest < ActiveSupport::TestCase
  def new_af(doc)
    attached_file = AttachedFile.new
    attached_file.document = doc
    attached_file.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attached_file.save
  end

  test 'AUTHOR UPLOADS REVISION BEFORE REVIEWERS ARE ASSIGNED TO DOCUMENT' do
    doc = documents(:new_submission)
    SubmitDocument.new(doc, doc.user).call
    assert_equal SendRevision.new(doc.attached_files.last, doc, doc.user).call,
                 'Your revision is submitted',
                 'Author unable to upload revision before reviewers are assigned.'
  end

  test 'AUTHOR SENDS REVISION TO REVIEWER' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call # notifies first reviewer
    new_af(doc)
    assert_equal SendRevision.new(doc.attached_files.last, doc, doc.user).call,
                 'Your revision was sent to the first reviewer: 1st_reviewer',
                 'Author unable to send revision to first reviewer.'
    ApproveDocument.new(doc).call # first reviewer approves document & notifies chair
    new_af(doc)
    assert_equal SendRevision.new(doc.attached_files.last, doc, doc.user).call,
                 'Your revision was sent to the editorial committee: Joe_Blow and Dolly_Parton',
                 'Author unable to send revision to committee.'
    ApproveDocument.new(doc).call # chair reviewer approves document & notifies final reviewer
    new_af(doc)
    assert_equal SendRevision.new(doc.attached_files.last, doc, doc.user).call,
                 'Your revision was sent to the final branch reviewer: final_reviewer',
                 'Author unable to send revision to final reviewer.'
    ApproveDocument.new(doc).call # final reviewer approves document & ends review
    assert_equal SendRevision.new(doc.attached_files.last, doc, doc.user).call,
                 'Error: document cannot be revised once its review is ended.',
                 'Author able to upload revision for completed document.'
  end

  test 'REVIEWER SENDS REVISION TO AUTHOR' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call # notifies first reviewer
    new_af(doc)
    assert_equal SendRevision.new(doc.attached_files.last, doc, users(:branch_first)).call,
                 'Your revision was sent to the corresponding author (author)',
                 '1st reviewer unable to send revision to author.'
    ApproveDocument.new(doc).call # first reviewer approves document & notifies chair
    new_af(doc)
    assert_equal SendRevision.new(doc.attached_files.last, doc, users(:chair)).call,
                 'Your revision was sent to the corresponding author (author)',
                 'Chair unable to send revision to author.'
    ApproveDocument.new(doc).call # chair reviewer approves document & notifies final reviewer
    new_af(doc)
    assert_equal SendRevision.new(doc.attached_files.last, doc, users(:chair)).call,
                 'Your revision was sent to the corresponding author (author)',
                 'Final reviewer unable to send revision to author.'
    ApproveDocument.new(doc).call # final reviewer approves document & ends review
    new_af(doc)
    assert_equal SendRevision.new(doc.attached_files.last, doc, doc.user).call,
                 'Error: document cannot be revised once its review is ended.',
                 'Author able to upload revision for completed document.'
  end
end
