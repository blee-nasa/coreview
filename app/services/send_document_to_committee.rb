# frozen_string_literal: true

# Document forwarded to Committee Review
class SendDocumentToCommittee
  def initialize(document, role = nil)
    @document = document
    @role = role
  end

  def call
    if @role == :branch_first
      @document.status_DS_FIRST_BRANCH_REV_ENDED!
    else
      @document.status_DS_REVIEWERS_ASSIGNED!
    end
    @document.create_event(:sent_to_committee)
    AttachedFileMailer.with(document: @document).notice_to_committee.deliver_now
    msg
  end

  private

  def msg
    "The chair person, #{ReviewerAttrFinder.new(@document, :chair_reviewer, :name).call}, and  committee members "\
  '(if any) were notified that the document is ready for review.'
  end
end
