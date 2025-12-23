# frozen_string_literal: true

# Author uploads new revision of document to website
# Website updates document status & timestamp and sends revision to reviewer
class SendRevisionToReviewer
  def initialize(revision, document)
    @revision = revision
    @document = document
  end

  def call
    AttachedFileMailer.with(document: @document, message: @revision.message).revision_to_reviewer.deliver_now
    add_event_to_document
    msg
  end

  private

  def add_event_to_document
    if @document.sent_to_branch_final?
      @document.create_event(:sent_to_branch_final)
    elsif @document.editorial_review?
      @document.create_event(:sent_to_committee)
    elsif @document.first_review?
      @document.create_event(:sent_to_branch_1st)
    end
  end

  def to_list
    if @document.first_review?
      User.with_role(:branch_first, @document)
    elsif @document.editorial_review?
      User.with_role(:chair_reviewer, @document) + User.with_role(:member_reviewer, @document)
    elsif @document.sent_to_branch_final?
      User.with_role(:branch_final, @document)
    end
  end

  def my_reviewer
    if @document.first_review?
      'first reviewer'
    elsif @document.editorial_review?
      'editorial committee'
    elsif @document.sent_to_branch_final?
      'final branch reviewer'
    end
  end

  def msg
    "Your revision was sent to the #{my_reviewer}: #{to_list.pluck(:name).to_sentence}"
  end
end
