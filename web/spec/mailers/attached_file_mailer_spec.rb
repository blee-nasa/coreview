# frozen_string_literal: true

require 'rails_helper'

RSpec.describe AttachedFileMailer, type: :mailer do
  it 'submission_notice routes composites document to composites group leader' do
    mail = AttachedFileMailer.with(document: documents(:new_submission)).submission_notice
    expect(mail.subject).to match('New Document Submitted')
    expect(mail.to).to eq(groups(:one).users.pluck(:email))
    expect(mail.cc.sort).to eq(%w[author@gmail.com branch_mgmt@gmail.com].sort)

    doc = documents(:srg)
    mail = AttachedFileMailer.with(document: doc).submission_notice
    expect(mail.subject).to match('New Document Submitted')
    expect(mail.to).to eq(groups(:three).users.pluck(:email))
    expect(mail.cc.sort).to eq(%w[author@gmail.com branch_mgmt@gmail.com].sort)

    mail = AttachedFileMailer.with(document: documents(:two)).submission_notice
    expect(mail.subject).to match('New Document Submitted')
    expect(mail.to.sort).to eq(groups(:two).users.pluck(:email).sort)
    expect(mail.cc.sort).to eq(%w[author@gmail.com branch_mgmt@gmail.com].sort)

    doc = documents(:one)
    mail = AttachedFileMailer.with(document: doc).submission_notice
    expect(mail.to).to eq(User.where(mgmt: 1).pluck(:email))
    expect(mail.cc).to eq([doc.user.email])
  end

  it 'revision_to_reviewer sends to current reviewer based on document stage' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id, member1_id: users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_ASSIGNED!
    doc.create_event(:sent_to_branch_1st)
    mail = AttachedFileMailer.with(document: doc, message: 'This is revision message 1').revision_to_reviewer
    expect(mail.subject).to match('New Revision Submitted by Author')
    expect(mail.to).to eq([users(:branch_first).email])
    expect(mail.cc).to eq([doc.user.email])

    doc.status_DS_FIRST_BRANCH_REV_ENDED!
    doc.create_event(:sent_to_committee)
    mail = AttachedFileMailer.with(document: doc, message: 'This is revision message 2').revision_to_reviewer
    expect(mail.to).to eq([users(:chair).email, users(:member1).email])
    expect(mail.cc).to eq([doc.user.email])
    expect(mail.body.encoded).to match('Editorial committee')
    expect(mail.body.encoded).to match('This is revision message 2')

    doc.status_DS_REVIEWERS_APPROVED!
    doc.create_event(:sent_to_branch_final)
    mail = AttachedFileMailer.with(document: doc).revision_to_reviewer
    expect(mail.to).to eq([users(:branch_final).email])
    expect(mail.cc).to eq([doc.user.email])
    expect(mail.body.encoded).to match('Final branch review')
  end

  it 'revision_to_author sends reviewer comments to the corresponding author' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id, member1_id: users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_ASSIGNED!
    doc.create_event(:sent_to_branch_1st)
    mail = AttachedFileMailer.with(document: doc,
                                   message: 'This is revision message 1',
                                   from: users(:branch_first)).revision_to_author
    expect(mail.subject).to match('New Comment on Your Submission')
    expect(mail.cc).to eq([users(:branch_first).email])
    expect(mail.to).to eq([doc.user.email])

    doc.status_DS_FIRST_BRANCH_REV_ENDED!
    doc.create_event(:sent_to_committee)
    mail = AttachedFileMailer.with(document: doc, from: users(:member1)).revision_to_author
    expect(mail.cc).to eq([users(:member1).email])
    expect(mail.to).to eq([doc.user.email])
    expect(mail.body.encoded).to match('Editorial committee')

    doc.status_DS_REVIEWERS_APPROVED!
    doc.create_event(:sent_to_branch_final)
    mail = AttachedFileMailer.with(document: doc, from: users(:branch_final)).revision_to_author
    expect(mail.cc).to eq([users(:branch_final).email])
    expect(mail.to).to eq([doc.user.email])
    expect(mail.body.encoded).to match('Final branch review')
  end

  it 'notice_to_first sends to first branch reviewer or SRG mgmt for radiation documents' do
    doc = documents(:one)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_ASSIGNED!
    doc.create_event(:sent_to_branch_1st)
    mail = AttachedFileMailer.with(document: doc).notice_to_first
    expect(mail.subject).to match('First Branch Review Assignment')
    expect(mail.to).to eq([users(:branch_first).email])
    expect(mail.cc).to eq([doc.user.email])

    doc = documents(:srg)
    assignment = Assignment.new(doc_id: doc.id,
                                chair_id: users(:chair).id,
                                branch_first_id: users(:srg_mgmt).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_APPROVED!
    doc.create_event(:sent_to_branch_1st)
    mail = AttachedFileMailer.with(document: doc).notice_to_first
    expect(mail.subject).to match('SRG Management Review Assignment')
    expect(mail.to).to eq([users(:srg_mgmt).email])
    expect(mail.cc).to eq([doc.user.email])
  end

  it 'notice_to_committee sends to all committee members after first branch review' do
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
    expect(mail.subject).to match('Editorial Committee Assignment')
    expect(mail.to.sort).to eq([users(:chair).email, users(:member1).email].sort)
    expect(mail.cc).to eq([doc.user.email])
  end

  it 'notice_to_final sends to final reviewer for both fast-track and standard review' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_DS_REVIEWERS_ASSIGNED!
    doc.create_event(:sent_to_branch_final)
    mail = AttachedFileMailer.with(document: doc, fasttrack: true).notice_to_final
    expect(mail.subject).to match('Final Branch Review Assignment - Fast Track')
    expect(mail.to).to eq([users(:branch_final).email])
    expect(mail.cc).to eq([doc.user.email])

    doc = documents(:one)
    assignment = Assignment.new(doc_id: doc.id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    mail = AttachedFileMailer.with(document: doc, fasttrack: false).notice_to_final
    expect(mail.subject).to match('Final Branch Review Assignment')
  end

  it 'approval_notice sends to author when document is approved by final reviewer' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    doc.status_completed!
    doc.create_event(:final_review_ends)
    mail = AttachedFileMailer.with(document: doc).approval_notice
    expect(mail.subject).to match('Document Approved')
    expect(mail.to).to eq([doc.user.email])
  end

  it 'withdrawal_notice sends to all assigned reviewers when document is withdrawn' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id, member1_id: users(:member1).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    mail = AttachedFileMailer.with(document: doc, user: users(:branch_final)).withdrawal_notice
    expect(mail.subject).to match('Document Withdrawn')
    expect(mail.to.sort).to eq(
      [users(:branch_first).email, users(:chair).email, users(:member1).email, users(:branch_final).email].sort
    )
  end

  it 'change_notice sends to all assigned reviewers when assignments are updated' do
    doc = documents(:new_submission)
    assignment = Assignment.new(doc_id: doc.id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id, member1_id: users(:member2).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    mail = AttachedFileMailer.with(document: doc, user: users(:branch_final)).change_notice
    expect(mail.subject).to match('Reviewer Assignment Update')
    expect(mail.to.sort).to eq(
      [users(:branch_first).email, users(:chair).email, users(:member2).email, users(:branch_final).email].sort
    )
  end

  context 'subject line branding' do
    let(:branch_name_short) { 'SUDD' }

    around do |example|
      original = ENV['BRANCH_NAME_SHORT']
      ENV['BRANCH_NAME_SHORT'] = branch_name_short
      example.run
      ENV['BRANCH_NAME_SHORT'] = original
    end

    it 'submission_notice subject includes CoReview and branch short name' do
      mail = AttachedFileMailer.with(document: documents(:new_submission)).submission_notice
      expect(mail.subject).to match('CoReview')
      expect(mail.subject).to match(branch_name_short)
    end

    it 'revision_to_reviewer subject includes CoReview and branch short name' do
      doc = documents(:new_submission)
      assignment = Assignment.new(doc_id: doc.id, branch_first_id: users(:branch_first).id,
                                  chair_id: users(:chair).id, member1_id: users(:member1).id,
                                  branch_final_id: users(:branch_final).id)
      AssignReviewersToDocument.new(assignment).call
      doc.status_DS_REVIEWERS_ASSIGNED!
      doc.create_event(:sent_to_branch_1st)
      mail = AttachedFileMailer.with(document: doc, message: 'test').revision_to_reviewer
      expect(mail.subject).to match('CoReview')
      expect(mail.subject).to match(branch_name_short)
    end

    it 'revision_to_author subject includes CoReview and branch short name' do
      mail = AttachedFileMailer.with(document: documents(:new_submission), message: 'test', from: users(:author)).revision_to_author
      expect(mail.subject).to match('CoReview')
      expect(mail.subject).to match(branch_name_short)
    end

    it 'notice_to_final subject includes CoReview and branch short name' do
      doc = documents(:new_submission)
      assignment = Assignment.new(doc_id: doc.id, branch_final_id: users(:branch_final).id)
      AssignReviewersToDocument.new(assignment).call
      mail = AttachedFileMailer.with(document: doc, fasttrack: false).notice_to_final
      expect(mail.subject).to match('CoReview')
      expect(mail.subject).to match(branch_name_short)
    end

    it 'notice_to_committee subject includes CoReview and branch short name' do
      doc = documents(:new_submission)
      assignment = Assignment.new(doc_id: doc.id, chair_id: users(:chair).id, member1_id: users(:member1).id,
                                  branch_final_id: users(:branch_final).id)
      AssignReviewersToDocument.new(assignment).call
      mail = AttachedFileMailer.with(document: doc).notice_to_committee
      expect(mail.subject).to match('CoReview')
      expect(mail.subject).to match(branch_name_short)
    end

    it 'notice_to_first subject includes CoReview and branch short name' do
      doc = documents(:one)
      assignment = Assignment.new(doc_id: doc.id, branch_first_id: users(:branch_first).id,
                                  branch_final_id: users(:branch_final).id)
      AssignReviewersToDocument.new(assignment).call
      doc.status_DS_REVIEWERS_ASSIGNED!
      doc.create_event(:sent_to_branch_1st)
      mail = AttachedFileMailer.with(document: doc).notice_to_first
      expect(mail.subject).to match('CoReview')
      expect(mail.subject).to match(branch_name_short)
    end

    it 'change_notice subject includes CoReview and branch short name' do
      doc = documents(:new_submission)
      assignment = Assignment.new(doc_id: doc.id, branch_first_id: users(:branch_first).id,
                                  chair_id: users(:chair).id, member1_id: users(:member1).id,
                                  branch_final_id: users(:branch_final).id)
      AssignReviewersToDocument.new(assignment).call
      mail = AttachedFileMailer.with(document: doc).change_notice
      expect(mail.subject).to match('CoReview')
      expect(mail.subject).to match(branch_name_short)
    end

    it 'approval_notice subject includes CoReview and branch short name' do
      mail = AttachedFileMailer.with(document: documents(:new_submission)).approval_notice
      expect(mail.subject).to match('CoReview')
      expect(mail.subject).to match(branch_name_short)
    end

    it 'withdrawal_notice subject includes CoReview and branch short name' do
      mail = AttachedFileMailer.with(document: documents(:new_submission), user: users(:author)).withdrawal_notice
      expect(mail.subject).to match('CoReview')
      expect(mail.subject).to match(branch_name_short)
    end
  end
end
