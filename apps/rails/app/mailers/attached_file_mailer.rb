# frozen_string_literal: true

# Notifications that alert users that document has
# been submitted or entered new step in the review
# Notification contain link to latest revision of document
class AttachedFileMailer < ApplicationMailer
  before_action :set_document_and_attachments

  # Sent when the user submits new document.
  def submission_notice
    to_list = submission_to_list
    mail(to: to_list, cc: submission_cc_list(to_list).uniq, subject: branded_subject('New Document Submitted'))
  end

  # Sends revisions to the corresponding_author
  def revision_to_reviewer
    @message = params[:message]
    mail(to: to_reviewer.pluck(:email),
         cc: @document.user.email,
         subject: branded_subject('New Revision Submitted by Author'))
  end

  # Sent when author uploads a new revision after final branch approval
  def revision_after_approval
    to_list = submission_to_list
    @revision_notice = if @document.status_completed?
                         'New Revision Submitted After Approval'
                       else
                         'New Revision Submitted for Final Branch Review'
                       end
    mail(to: to_list, subject: branded_subject(@revision_notice))
  end

  # Sends revisions to a reviewer
  def revision_to_author
    @message = params[:message]
    @submitted_by = params[:from]
    mail(to: @document.user.email,
         cc: @submitted_by.email,
         subject: branded_subject('New Comment on Your Submission'))
  end

  # Notification of branch final review of document
  # fasttrack = true if the final review is the only review
  # fasttrack = false if the final review is preceded by either first review of committee review
  def notice_to_final
    @fast_track = params[:fasttrack]
    @reviewers = ReviewerNames.new(@document).call
    recipient = reviewer_email(:branch_final)
    my_cc = [@document.user.email]
    if @fast_track && @document.subject.name?('Space_Radiation') && !recipient.eql?(ENV['RADIATION_RECIPIENT_EMAIL'])
      my_cc.append(ENV['RADIATION_RECIPIENT_EMAIL'])
    end
    mail(to: recipient,
         cc: my_cc,
         subject: branded_subject(@fast_track ? 'Final Branch Review Assignment - Fast Track' : 'Final Branch Review Assignment'))
  end

  # Sent after reviewers have been assigned
  # Notification is sent to editorial committee
  def notice_to_committee
    @reviewers = ReviewerNames.new(@document).call
    mail(to: committee,
         cc: @document.user.email,
         subject: branded_subject('Editorial Committee Assignment'))
  end

  # Sent after reviewers have been assigned
  # Notification is sent to first reviewer
  def notice_to_first
    @reviewers = ReviewerNames.new(@document).call
    mail(to: reviewer_email(:branch_first),
         cc: @document.user.email,
         subject: branded_subject(@document.subject.name?('Space_Radiation') ? 'SRG Management Review Assignment' : 'First Branch Review Assignment'))
  end

  # Sent when management revises assignments
  def change_notice
    @reviewers = ReviewerNames.new(@document).call
    mail(to: assigned_to_doc, subject: branded_subject('Reviewer Assignment Update'))
  end

  # Send author/branch admin notification that document is approved
  def approval_notice
    to_list = [@document.user.email]
    to_list << ENV['RESPONSIBLE_DESIGNER_EMAIL'] if @document.category_Conf_poster?
    mail(to: to_list,
         subject: branded_subject('Document Approved'))
  end

  # Send author/reviewers notification that document has been withdrawn
  def withdrawal_notice
    @withdrawn_by = params[:user]
    mail(to: assigned_to_doc, subject: branded_subject('Document Withdrawn'))
  end

  private

  def set_document_and_attachments
    @document = params[:document]
    @attchments = attached_to_document(@document)
  end

  def attached_to_document(doc)
    # if doc.status_completed?
    #   doc.attached_files.where('submitted_by_author = ?', true).min { |a, b| b.created_at <=> a.created_at }
    # else
    #   doc.attached_files.last
    # end
    doc.attached_files.last
  end

  def assigned_to_doc
    @document.roles.map { |r| r.users.pluck(:email) }.flatten
  end

  def reviewer_email(role)
    ReviewerAttrFinder.new(@document, role, :email).call
  end

  # Send notification to branch mgmt or to the appropriate group leaders
  def submission_to_list
    group = @document.subject&.group
    return User.where(mgmt: 1).pluck(:email) if group.nil?

    group.users.pluck(:email)
  end

  # CC notification to branch mgmt and author (if not already in the to list)
  def submission_cc_list(to_list)
    cc_arry = User.where(mgmt: 1).pluck(:email)
    cc_arry.append(@document.user&.email)
    cc_arry = cc_arry.reject { |x| to_list.include? x }
    cc_arry.reject(&:blank?)
  end

  # Send revision to reviewer
  def to_reviewer
    if @document.first_review?
      User.with_role(:branch_first, @document)
    elsif @document.editorial_review?
      User.with_role(:chair_reviewer, @document) + User.with_role(:member_reviewer, @document)
    elsif @document.sent_to_branch_final?
      User.with_role(:branch_final, @document)
    end
  end

  # Send revision to editorial committee
  def committee
    User.with_role(:chair_reviewer, @document).pluck(:email) + User.with_role(:member_reviewer, @document).pluck(:email)
  end
end
