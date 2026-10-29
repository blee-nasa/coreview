# frozen_string_literal: true

require 'test_helper'

class SendRevisionTest < ActiveSupport::TestCase
  def new_af(doc)
    attached_file = AttachedFile.new
    attached_file.document = doc
    attached_file.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attached_file.save
  end

  test 'author uploads revision before reviewers are assigned to document' do
    doc = documents(:new_submission)
    SubmitDocument.new(doc, doc.user).call
    assert_equal SendRevision.new(doc.attached_files.last, doc, doc.user).call,
                 'Your revision is submitted',
                 'Author unable to upload revision before reviewers are assigned.'
  end

  test 'author sends revision to reviewer' do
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
    ApproveDocument.new(doc).call # chair reviewer approves document -> DS_REVIEWERS_APPROVED
    new_af(doc)
    assert_equal SendRevision.new(doc.attached_files.last, doc, doc.user).call,
                 'Your revision was sent to the final branch reviewer: final_reviewer',
                 'Author unable to send revision to final reviewer.'
    ApproveDocument.new(doc).call # final reviewer approves document -> completed
    new_af(doc)
    assert_equal SendRevision.new(doc.attached_files.last, doc, doc.user).call,
                 'Your revision was saved.',
                 'Author able to upload revision after review is completed.'
  end

  test 'reviewer sends revision to author' do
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
    ApproveDocument.new(doc).call # chair reviewer approves document -> DS_REVIEWERS_APPROVED
    new_af(doc)
    assert_equal SendRevision.new(doc.attached_files.last, doc, users(:branch_final)).call,
                 'Your revision was sent to the corresponding author (author)',
                 'Final reviewer unable to send revision to author.'
    ApproveDocument.new(doc).call # final reviewer approves document -> completed
    new_af(doc)
    assert_equal SendRevision.new(doc.attached_files.last, doc, doc.user).call,
                 'Your revision was saved.',
                 'Author able to upload revision after review is completed.'
  end

  test 'final reviewer revision after committee approval emails the author' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call
    ApproveDocument.new(doc).call # first reviewer approves -> editorial review
    ApproveDocument.new(doc).call # chair approves -> sets DS_REVIEWERS_APPROVED, sends to final

    assert doc.status_DS_REVIEWERS_APPROVED?, 'Expected document to be in final review'

    new_af(doc)
    ActionMailer::Base.deliveries.clear
    SendRevision.new(doc.attached_files.last, doc, users(:branch_final)).call
    mail = ActionMailer::Base.deliveries.last
    assert_match 'New Comment on Your Submission', mail.subject
    assert_equal [doc.user.email], mail.to
    assert_equal [users(:branch_final).email], mail.cc
    assert_equal 'branch_final_returned_to_author', doc.events.last.e_type
  end

  test 'corresponding author can upload a new revision during final review' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call
    ApproveDocument.new(doc).call # first reviewer approves -> editorial review
    ApproveDocument.new(doc).call # chair approves -> sets DS_REVIEWERS_APPROVED, sends to final

    assert doc.status_DS_REVIEWERS_APPROVED?, 'Expected document to be in final review'

    new_af(doc)
    result = SendRevision.new(doc.attached_files.last, doc, doc.user).call
    assert_equal 'Your revision was sent to the final branch reviewer: final_reviewer', result,
                 'Corresponding author revision during final review should go to the final reviewer'
  end

  test 'non-author can upload a revision during final review' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call
    ApproveDocument.new(doc).call # first reviewer approves -> editorial review
    ApproveDocument.new(doc).call # chair approves -> sets DS_REVIEWERS_APPROVED, sends to final

    assert doc.status_DS_REVIEWERS_APPROVED?, 'Expected document to be in final review'

    new_af(doc)
    result = SendRevision.new(doc.attached_files.last, doc, users(:branch_first)).call
    assert_equal 'Your revision was sent to the corresponding author (author)', result,
                 'Non-author revision during final review should go to the author'
  end

  test 'corresponding author can upload a new revision after review is completed' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call
    ApproveDocument.new(doc).call # first reviewer approves -> final review
    ApproveDocument.new(doc).call # final reviewer approves -> completed

    assert doc.status_completed?, 'Expected document to be completed'

    new_af(doc)
    result = SendRevision.new(doc.attached_files.last, doc, doc.user).call
    assert_equal 'Your revision was saved.', result,
                 'Corresponding author should be able to upload after review is completed'
  end

  test 'non-author cannot upload a revision after review is completed' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(doc).call
    ApproveDocument.new(doc).call
    ApproveDocument.new(doc).call

    assert doc.status_completed?, 'Expected document to be completed'

    new_af(doc)
    result = SendRevision.new(doc.attached_files.last, doc, users(:branch_first)).call
    assert_equal 'Error: document cannot be revised once its review is ended.', result,
                 'Non-author should not be able to upload after review is completed'
  end
end
