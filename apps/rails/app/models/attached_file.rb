# frozen_string_literal: true

# Model represents revisions uploaded by author or reviewers
class AttachedFile < ApplicationRecord
  belongs_to :document
  has_one_attached :my_content
  has_one_attached :my_notes

  attr_accessor :message, :my_context # my_context is role of user who is uploading

  enum :version_tag, {
    branch_approved: 1,
    strives_approved: 2,
    submitted_to_journal: 3,
    accepted_by_journal: 4
  }, prefix: :tag

  validate :at_least_one_attachment

  def delete_content
    my_content.purge if my_content.attached?
  end

  def delete_notes
    my_notes.purge if my_notes.attached?
  end

  def content_file_available?
    stored_file_available?(my_content)
  end

  def notes_file_available?
    stored_file_available?(my_notes)
  end

  def create_label(user)
    update_attribute(:submitted_by_author, document.user_id.eql?(user.id))
    pending_review = document.events.empty?
    str =
      if pending_review && document.attached_files.count == 1
        'Original submission'
      elsif pending_review
        'Revised submission'
      elsif document.user.eql?(user)
        "#{user.name} (#{author_label(document)})"
      else
        "#{user.name} (#{reviewer_label(user, document)})"
      end
    update_attribute(:label, str)
  end

  def delete_uploads
    my_content.purge if my_content.attached?
    my_notes.purge if my_notes.attached?
  end

  private

  def stored_file_available?(attachment)
    attachment.attached? && attachment.blob.service.exist?(attachment.blob.key)
  end

  def at_least_one_attachment
    return if my_content.attached? || my_notes.attached?

    errors.add(:base, at_least_one_err_msg)
  end

  def at_least_one_err_msg
    'You must provide a file containing either a revision or notes to upload.'\
               " Short comments like 'Looks good to me' or 'Thanks for the feedback' "\
               " don't need to be entered into the website's database"\
               ' and can be emailed directly to the author or reviewer.'\
               ' However, you can use the message box to add a short message'\
               ' to the notification for the uploads.'
  end

  def author_label(doc)
    if doc.first_review?
      doc.subject.name?('Space_Radiation') ? 'author to SRG Manager reviewer' : 'author to first_reviewer'
    elsif doc.sent_to_branch_final?
      'author to final reviewer'
    elsif doc.editorial_review?
      'author to editorial committee'
    end
  end

  def reviewer_label(user, doc)
    str = ''
    if doc.first_review?
      str = doc.subject.name?('Space_Radiation') ? 'SRG_mgmt_reviewer' : 'first_reviewer'
    elsif doc.sent_to_branch_final?
      str = 'final reviewer'
    elsif user.has_role?(:chair_reviewer, doc)
      str = 'committee chair'
    elsif user.has_role?(:member_reviewer, doc)
      str = 'committee member'
    end
    "#{str} to author"
  end
end
