# Preview all emails at http://localhost:3000/rails/mailers/attached_file_mailer_preview
#
# Requires at least one Document with an associated Subject, User, and
# AttachedFile to exist in the development database.
class AttachedFileMailerPreview < ActionMailer::Preview

  FakeAttachment = Struct.new(:my_content, :my_notes)
  FakeBlob = Struct.new(:attached?) do
    def attached? = false
  end

  def submission_notice
    AttachedFileMailer.with(document: document).submission_notice
  end

  def submission_notice_radiation
    AttachedFileMailer.with(document: radiation_document).submission_notice
  end

  def revision_to_reviewer
    AttachedFileMailer.with(document: document_at_first_review, message: 'Please review the attached revision.').revision_to_reviewer
  end

  def revision_to_author
    AttachedFileMailer.with(
      document: document_at_first_review,
      message: 'Please address the reviewer comments.',
      from: User.first
    ).revision_to_author
  end

  def notice_to_final
    AttachedFileMailer.with(document: document_with_reviewers, fasttrack: false).notice_to_final
  end

  def notice_to_final_fasttrack
    AttachedFileMailer.with(document: document_with_reviewers, fasttrack: true).notice_to_final
  end

  def notice_to_committee
    AttachedFileMailer.with(document: document_with_reviewers).notice_to_committee
  end

  def notice_to_first
    AttachedFileMailer.with(document: document_with_reviewers).notice_to_first
  end

  def change_notice
    AttachedFileMailer.with(document: document_with_reviewers).change_notice
  end

  def approval_notice
    AttachedFileMailer.with(document: document_with_fake_attachment).approval_notice
  end

  def withdrawal_notice
    AttachedFileMailer.with(document: document_with_reviewers, user: User.first).withdrawal_notice
  end

  private

  def document
    Document.first
  end

  def radiation_document
    doc = Document.first
    fake_subject = Subject.new(name: 'Space_Radiation')
    doc.define_singleton_method(:subject) { fake_subject }
    doc
  end

  def document_with_reviewers
    Document.find_by(title: 'Mako Reactor Structural Integrity Under Sustained Load') || Document.first
  end

  def document_at_first_review
    doc = document_with_reviewers
    doc.define_singleton_method(:first_review?) { true }
    doc.define_singleton_method(:editorial_review?) { false }
    doc.define_singleton_method(:sent_to_branch_final?) { false }
    doc
  end

  def document_with_fake_attachment
    doc = document_with_reviewers
    fake_blob = FakeBlob.new
    fake_attachment = FakeAttachment.new(fake_blob, fake_blob)
    allow_list = doc.attached_files
    allow_list.define_singleton_method(:last) { fake_attachment }
    doc
  end

end
