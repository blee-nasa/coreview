# frozen_string_literal: true

require 'test_helper'

class AttachedFileMailerTest < ActionMailer::TestCase
  test 'submission_notice routes composites document to composites group leader' do
    # new submission is composites document
    # composite group leader(s) should be notified
    # branch mgmt and author should be cc'd
    mail = AttachedFileMailer.with(document: documents(:new_submission)).submission_notice
    assert_match 'New Document Submitted', mail.subject
    composite_managers_email = groups(:one).users.pluck(:email)
    assert_equal composite_managers_email, mail.to
    assert_equal %w[author@gmail.com branch_mgmt@gmail.com].sort, mail.cc.sort

    # submission is radiation document
    # Radiation group leader(s) should be notified
    # branch mgmt and author should be cc'd
    doc = documents(:srg)
    mail = AttachedFileMailer.with(document: doc).submission_notice
    srg_manager_email = groups(:three).users.pluck(:email)
    assert_match 'New Document Submitted', mail.subject
    assert_equal srg_manager_email, mail.to
    assert_equal %w[author@gmail.com branch_mgmt@gmail.com].sort, mail.cc.sort

    # submission is metals document
    # Metals group leader(s) should be notified
    # branch mgmt and author should be cc'd
    mail = AttachedFileMailer.with(document: documents(:two)).submission_notice
    assert_match 'New Document Submitted', mail.subject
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

  test 'submission_notice body includes radiation recipient name for radiation documents' do
    original = ENV['RADIATION_RECIPIENT_NAME']
    ENV['RADIATION_RECIPIENT_NAME'] = 'Jane Doe'

    mail = AttachedFileMailer.with(document: documents(:srg)).submission_notice
    assert_match 'Jane Doe', mail.body.encoded
    assert_match 'Contact Jane Doe to make reviewer assignments', mail.body.encoded
  ensure
    ENV['RADIATION_RECIPIENT_NAME'] = original
  end

  test 'revision_to_reviewer sends to current reviewer based on document stage' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id, member1_id:  users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_ASSIGNED!
    doc.create_event(:sent_to_branch_1st)
    mail = AttachedFileMailer.with(document: doc, message: 'This is revision message 1').revision_to_reviewer
    assert_match 'New Revision Submitted by Author', mail.subject
    assert_equal [users(:branch_first).email], mail.to
    assert_equal [doc.user.email], mail.cc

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

  test 'revision_to_author sends reviewer comments to the corresponding author' do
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
    assert_match 'New Comment on Your Submission', mail.subject
    assert_equal [users(:branch_first).email], mail.cc
    assert_equal [doc.user.email], mail.to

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

  test 'notice_to_first sends to first branch reviewer or SRG mgmt for radiation documents' do
    # first review of non-radiation document
    doc = documents(:one)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_ASSIGNED!
    doc.create_event(:sent_to_branch_1st)
    mail = AttachedFileMailer.with(document: doc).notice_to_first
    assert_match 'First Branch Review Assignment', mail.subject
    assert_equal [users(:branch_first).email], mail.to
    assert_equal [doc.user.email], mail.cc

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
    assert_match 'SRG Management Review Assignment', mail.subject
    assert_equal [users(:srg_mgmt).email], mail.to
    assert_equal [doc.user.email], mail.cc
  end

  test 'notice_to_committee sends to all committee members after first branch review' do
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
    assert_match 'Editorial Committee Assignment', mail.subject
    assert_equal [users(:chair).email, users(:member1).email].sort, mail.to.sort
    assert_equal [doc.user.email], mail.cc
  end

  test 'notice_to_final sends to final reviewer for both fast-track and standard review' do
    # notify fast_track
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_ASSIGNED!
    doc.create_event(:sent_to_branch_final)
    mail = AttachedFileMailer.with(document: doc, fasttrack: true).notice_to_final
    assert_match 'Final Branch Review Assignment - Fast Track', mail.subject
    assert_equal [users(:branch_final).email], mail.to
    assert_equal [doc.user.email], mail.cc

    # notify non-fast_track
    doc = documents(:one)
    assignment = Assignment.new(doc_id: doc.id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    mail = AttachedFileMailer.with(document: doc, fasttrack: false).notice_to_final
    assert_match 'Final Branch Review Assignment', mail.subject
  end

  test 'revision_after_approval omits approval wording during final branch review' do
    doc = documents(:new_submission)
    doc.status_DS_REVIEWERS_APPROVED!

    mail = AttachedFileMailer.with(document: doc).revision_after_approval

    assert_match 'New Revision Submitted for Final Branch Review', mail.subject
    assert_no_match(/After Approval/i, mail.subject)
    assert_match 'New Revision Submitted for Final Branch Review', mail.body.encoded
    assert_no_match(/After Approval/i, mail.body.encoded)
  end

  test 'revision_after_approval retains approval wording after final approval' do
    doc = documents(:new_submission)
    doc.status_completed!

    mail = AttachedFileMailer.with(document: doc).revision_after_approval

    assert_match 'New Revision Submitted After Approval', mail.subject
    assert_match 'New Revision Submitted After Approval', mail.body.encoded
  end

  test 'approval_notice sends to author when document is approved by final reviewer' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_completed!
    doc.create_event(:final_review_ends)
    mail = AttachedFileMailer.with(document: doc).approval_notice
    assert_match 'Document Approved', mail.subject
    assert_equal [doc.user.email], mail.to
  end

  test 'withdrawal_notice sends to all assigned reviewers when document is withdrawn' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id, member1_id:  users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    mail = AttachedFileMailer.with(document: doc, user: users(:branch_final)).withdrawal_notice
    assert_match 'Document Withdrawn', mail.subject
    assert_equal(
      [users(:branch_first).email, users(:chair).email, users(:member1).email, users(:branch_final).email].sort,
      mail.to.sort
    )
  end

  test 'change_notice sends to all assigned reviewers when assignments are updated' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id, member1_id:  users(:member2).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    mail = AttachedFileMailer.with(document: doc, user: users(:branch_final)).change_notice
    assert_match 'Reviewer Assignment Update', mail.subject
    assert_equal(
      [users(:branch_first).email, users(:chair).email, users(:member2).email, users(:branch_final).email].sort,
      mail.to.sort
    )
  end

  # Subject line rebranding tests - each action must include CoReview and BRANCH_NAME_SHORT
  class SubjectLineTest < ActionMailer::TestCase
    BRANCH_NAME_SHORT = 'SUDD'.freeze

    setup do
      @original = ENV['BRANCH_NAME_SHORT']
      ENV['BRANCH_NAME_SHORT'] = BRANCH_NAME_SHORT
    end

    teardown do
      ENV['BRANCH_NAME_SHORT'] = @original
    end

    test 'submission_notice subject includes CoReview and branch short name' do
      mail = AttachedFileMailer.with(document: documents(:new_submission)).submission_notice
      assert_match 'CoReview', mail.subject
      assert_match BRANCH_NAME_SHORT, mail.subject
    end

    test 'revision_to_reviewer subject includes CoReview and branch short name' do
      doc = documents(:new_submission)
      assignment = Assignment.new(doc_id: doc.id, branch_first_id: users(:branch_first).id,
                                  chair_id: users(:chair).id, member1_id: users(:member1).id,
                                  branch_final_id: users(:branch_final).id)
      AssignReviewersToDocument.new(assignment).call
      doc.status_DS_REVIEWERS_ASSIGNED!
      doc.create_event(:sent_to_branch_1st)
      mail = AttachedFileMailer.with(document: doc, message: 'test').revision_to_reviewer
      assert_match 'CoReview', mail.subject
      assert_match BRANCH_NAME_SHORT, mail.subject
    end

    test 'revision_to_author subject includes CoReview and branch short name' do
      mail = AttachedFileMailer.with(document: documents(:new_submission), message: 'test', from: users(:author)).revision_to_author
      assert_match 'CoReview', mail.subject
      assert_match BRANCH_NAME_SHORT, mail.subject
    end

    test 'notice_to_final subject includes CoReview and branch short name' do
      doc = documents(:new_submission)
      assignment = Assignment.new(doc_id: doc.id, branch_final_id: users(:branch_final).id)
      AssignReviewersToDocument.new(assignment).call
      mail = AttachedFileMailer.with(document: doc, fasttrack: false).notice_to_final
      assert_match 'CoReview', mail.subject
      assert_match BRANCH_NAME_SHORT, mail.subject
    end

    test 'notice_to_committee subject includes CoReview and branch short name' do
      doc = documents(:new_submission)
      assignment = Assignment.new(doc_id: doc.id, chair_id: users(:chair).id, member1_id: users(:member1).id,
                                  branch_final_id: users(:branch_final).id)
      AssignReviewersToDocument.new(assignment).call
      mail = AttachedFileMailer.with(document: doc).notice_to_committee
      assert_match 'CoReview', mail.subject
      assert_match BRANCH_NAME_SHORT, mail.subject
    end

    test 'notice_to_first subject includes CoReview and branch short name' do
      doc = documents(:one)
      assignment = Assignment.new(doc_id: doc.id, branch_first_id: users(:branch_first).id,
                                  branch_final_id: users(:branch_final).id)
      AssignReviewersToDocument.new(assignment).call
      doc.status_DS_REVIEWERS_ASSIGNED!
      doc.create_event(:sent_to_branch_1st)
      mail = AttachedFileMailer.with(document: doc).notice_to_first
      assert_match 'CoReview', mail.subject
      assert_match BRANCH_NAME_SHORT, mail.subject
    end

    test 'change_notice subject includes CoReview and branch short name' do
      doc = documents(:new_submission)
      assignment = Assignment.new(doc_id: doc.id, branch_first_id: users(:branch_first).id,
                                  chair_id: users(:chair).id, member1_id: users(:member1).id,
                                  branch_final_id: users(:branch_final).id)
      AssignReviewersToDocument.new(assignment).call
      mail = AttachedFileMailer.with(document: doc).change_notice
      assert_match 'CoReview', mail.subject
      assert_match BRANCH_NAME_SHORT, mail.subject
    end

    test 'approval_notice subject includes CoReview and branch short name' do
      mail = AttachedFileMailer.with(document: documents(:new_submission)).approval_notice
      assert_match 'CoReview', mail.subject
      assert_match BRANCH_NAME_SHORT, mail.subject
    end

    test 'withdrawal_notice subject includes CoReview and branch short name' do
      mail = AttachedFileMailer.with(document: documents(:new_submission), user: users(:author)).withdrawal_notice
      assert_match 'CoReview', mail.subject
      assert_match BRANCH_NAME_SHORT, mail.subject
    end
  end
end
