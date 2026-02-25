# frozen_string_literal: true

require 'test_helper'

class AttachedFileMailerTest < ActionMailer::TestCase
  test 'SUBMISSION_NOTICE' do
    # new submission is composites document
    # composite group leader(s) should be notified
    # branch mgmt and author should be cc'd
    mail = AttachedFileMailer.with(document: documents(:new_submission)).submission_notice
    assert_equal 'DTTRB Review website: new document submitted', mail.subject
    composite_managers_email = groups(:one).users.pluck(:email)
    assert_equal composite_managers_email, mail.to
    assert_equal %w[author@gmail.com branch_mgmt@gmail.com].sort, mail.cc.sort
    assert_equal File.read(file_fixture('submission_notice.html')).split, mail.body.raw_source.split

    # submission is radiation document
    # Radiation group leader(s) should be notified
    # branch mgmt and author should be cc'd
    doc = documents(:srg)
    mail = AttachedFileMailer.with(document: doc).submission_notice
    srg_manager_email = groups(:three).users.pluck(:email)
    assert_equal 'DTTRB Review website: new document submitted', mail.subject
    assert_equal srg_manager_email, mail.to
    assert_equal %w[author@gmail.com branch_mgmt@gmail.com].sort, mail.cc.sort
    assert_equal File.read(file_fixture('submission_notice_rad.html')).split, mail.body.raw_source.split

    # submission is metals document
    # Metals group leader(s) should be notified
    # branch mgmt and author should be cc'd
    mail = AttachedFileMailer.with(document: documents(:two)).submission_notice
    assert_equal 'DTTRB Review website: new document submitted', mail.subject
    metals_manager_emails = groups(:two).users.pluck(:email)
    assert_equal metals_manager_emails.sort, mail.to.sort
    assert_equal %w[author@gmail.com branch_mgmt@gmail.com].sort, mail.cc.sort

    # submission is General_Engineering subject
    # Branch mgmt should be notified
    # author should be cc'd
    doc = documents(:one)
    mail = AttachedFileMailer.with(document: doc).submission_notice
    branch_mgmt_email = User.where(mgmt: 1).pluck(:email)
    assert_equal branch_mgmt_email, mail.to
    assert_equal [doc.user.email], mail.cc
  end

  test 'REVISION_TO_REVIEWER' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id, member1_id:  users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_ASSIGNED!
    doc.create_event(:sent_to_branch_1st)
    mail = AttachedFileMailer.with(document: doc, message: 'This is revision message 1').revision_to_reviewer
    assert_equal 'DTTRB Review website: revision submitted by author', mail.subject
    assert_equal [users(:branch_first).email], mail.to
    assert_equal [doc.user.email], mail.cc
    assert_equal File.read(file_fixture('revision_to_first_reviewer.html')).split, mail.body.raw_source.split

    doc.status_DS_FIRST_BRANCH_REV_ENDED!
    doc.create_event(:sent_to_committee)
    mail = AttachedFileMailer.with(document: doc, message: 'This is revision message 2').revision_to_reviewer
    assert_equal [users(:chair).email, users(:member1).email], mail.to
    assert_equal [doc.user.email], mail.cc
    assert_match 'Editorial committee', mail.body.encoded
    assert_match 'This is revision message 2', mail.body.encoded

    doc.status_DS_REVIEWERS_APPROVED!
    doc.create_event(:sent_to_branch_final)
    mail = AttachedFileMailer.with(document: doc).revision_to_reviewer
    assert_equal [users(:branch_final).email], mail.to
    assert_equal [doc.user.email], mail.cc
    assert_match 'Final branch review', mail.body.encoded
  end

  test 'REVISION_TO_AUTHOR' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id, member1_id:  users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_ASSIGNED!
    doc.create_event(:sent_to_branch_1st)
    mail = AttachedFileMailer.with(document: doc,
                                   message: 'This is revision message 1',
                                   from: users(:branch_first)).revision_to_author
    assert_equal 'DTTRB Review website: comments for the author', mail.subject
    assert_equal [users(:branch_first).email], mail.cc
    assert_equal [doc.user.email], mail.to
    assert_equal File.read(file_fixture('revision_from_first_reviewer.html')).split, mail.body.raw_source.split

    doc.status_DS_FIRST_BRANCH_REV_ENDED!
    doc.create_event(:sent_to_committee)
    mail = AttachedFileMailer.with(document: doc,
                                   from: users(:member1)).revision_to_author
    assert_equal [users(:member1).email], mail.cc
    assert_equal [doc.user.email], mail.to
    assert_match 'Editorial committee', mail.body.encoded

    doc.status_DS_REVIEWERS_APPROVED!
    doc.create_event(:sent_to_branch_final)
    mail = AttachedFileMailer.with(document: doc,
                                   from: users(:branch_final)).revision_to_author
    assert_equal [users(:branch_final).email], mail.cc
    assert_equal [doc.user.email], mail.to
    assert_match 'Final branch review', mail.body.encoded
  end

  test 'NOTICE_TO_FIRST' do
    # first review of non-radiation document
    doc = documents(:one)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_ASSIGNED!
    doc.create_event(:sent_to_branch_1st)
    mail = AttachedFileMailer.with(document: doc).notice_to_first
    assert_equal 'DTTRB Review website: start of first branch review', mail.subject
    assert_equal [users(:branch_first).email], mail.to
    assert_equal [doc.user.email], mail.cc
    assert_equal File.read(file_fixture('first_review_notice.html')).split, mail.body.raw_source.split

    # srg mgmt review of radiation document
    doc = documents(:srg)
    assignment = Assignment.new(doc_id: doc.id,
                                chair_id: users(:chair).id,
                                branch_first_id: users(:srg_mgmt).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_APPROVED!
    doc.create_event(:sent_to_branch_1st)
    mail = AttachedFileMailer.with(document: doc).notice_to_first
    assert_equal 'DTTRB Review website: start of SRG mgmt review', mail.subject
    assert_equal [users(:srg_mgmt).email], mail.to
    assert_equal [doc.user.email], mail.cc
    assert_equal File.read(file_fixture('first_review_notice_rad.html')).split, mail.body.raw_source.split
  end

  test 'NOTICE_TO_COMMITTEE' do
    # first review of non-radiation document
    doc = documents(:one)
    assignment = Assignment.new(doc_id: doc.id,
                                chair_id: users(:chair).id,
                                branch_first_id: users(:branch_first).id,
                                member1_id: users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_FIRST_BRANCH_REV_ENDED!
    doc.create_event(:sent_to_committee)
    mail = AttachedFileMailer.with(document: doc).notice_to_committee
    assert_equal 'DTTRB Review website: editorial committee', mail.subject
    assert_equal [users(:chair).email, users(:member1).email].sort, mail.to.sort
    assert_equal [doc.user.email], mail.cc
    assert_equal File.read(file_fixture('committee_notice.html')).split, mail.body.raw_source.split
  end

  test 'NOTICE_TO_FINAL' do
    # notify fast_track
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_ASSIGNED!
    doc.create_event(:sent_to_branch_final)
    mail = AttachedFileMailer.with(document: doc, fasttrack: true).notice_to_final
    assert_equal 'DTTRB Review website: fast-track', mail.subject
    assert_equal [users(:branch_final).email], mail.to
    assert_equal [doc.user.email], mail.cc
    assert_equal File.read(file_fixture('fast_track_notice.html')).split, mail.body.raw_source.split

    # special case for fast-track:  if radiation document then add
    # john norbury to the cc list if he  is not the final reviewer
    doc.subject = subjects(:four)
    mail = AttachedFileMailer.with(document: doc, fasttrack: true).notice_to_final
    assert_equal %w[author@gmail.com john.w.norbury@nasa.gov], mail.cc

    # notify non-fast_track
    doc = documents(:one)
    assignment = Assignment.new(doc_id: doc.id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    mail = AttachedFileMailer.with(document: doc, fasttrack: false).notice_to_final
    assert_equal 'DTTRB Review website: start final', mail.subject
  end

  test 'APPROVAL_NOTICE' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_completed!
    doc.create_event(:final_review_ends)
    mail = AttachedFileMailer.with(document: doc).approval_notice
    assert_equal 'DTTRB Review website: approved by final reviewer', mail.subject
    assert_equal [doc.user.email], mail.to
    assert_equal File.read(file_fixture('final_approval_notice.html')).split,
                 mail.body.raw_source.split
    # copy sent to susanne waltz if poster is approved
    doc = documents(:new_submission)
    doc.category = 'Conf_poster'
    mail = AttachedFileMailer.with(document: doc).approval_notice
    assert_equal [doc.user.email, 's.waltz@nasa.gov'], mail.to
  end

  test 'WITHDRAWAL_NOTICE' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id, member1_id:  users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    mail = AttachedFileMailer.with(document: doc, user: users(:branch_final)).withdrawal_notice
    assert_equal 'DTTRB Review website: document withdrawn', mail.subject
    assert_equal(
      [users(:branch_first).email, users(:chair).email, users(:member1).email, users(:branch_final).email].sort,
      mail.to.sort
    )
    assert_equal File.read(file_fixture('withdrawal_notice.html')).split, mail.body.raw_source.split
  end

  test 'CHANGE_NOTICE' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id, member1_id:  users(:member2).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    mail = AttachedFileMailer.with(document: doc, user: users(:branch_final)).change_notice
    assert_equal 'DTTRB Review website: change in reviewers assigned', mail.subject
    assert_equal(
      [users(:branch_first).email, users(:chair).email, users(:member2).email, users(:branch_final).email].sort,
      mail.to.sort
    )
    assert_equal File.read(file_fixture('change_notice.html')).split, mail.body.raw_source.split
  end
end
