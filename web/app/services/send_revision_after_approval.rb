# frozen_string_literal: true

# Author uploads a new revision after final branch approval (e.g., for STRIVES or journal submission).
# Notifies branch management and confirms the upload.
class SendRevisionAfterApproval
  def initialize(revision, document)
    @revision = revision
    @document = document
  end

  def call
    AttachedFileMailer.with(document: @document).revision_after_approval.deliver_now
    'Your revision was saved.'
  end
end
