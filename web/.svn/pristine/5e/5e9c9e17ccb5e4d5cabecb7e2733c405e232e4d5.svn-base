# frozen_string_literal: true

# Revision uploaded to website by a reviewer
# Website updates document status & timestamp and emails the author
class SendRevisionToAuthor
  def initialize(revision, document, user)
    @revision = revision
    @document = document
    @user = user
  end

  def call
    add_event_to_document
    AttachedFileMailer.with(document: @document,
                            message: @revision.message, from: @user).revision_to_author.deliver_now
    msg
  end

  private

  def add_event_to_document
    if @document.sent_to_branch_final?
      @document.create_event(:branch_final_returned_to_author)
    elsif @document.first_review?
      @document.create_event(:branch_1st_returned_to_author)
    elsif @document.editorial_review?
      @document.create_event(:committee_returned_to_author)
    end
  end

  def msg
    "Your revision was sent to the corresponding author (#{@document.user.name})"
  end
end
