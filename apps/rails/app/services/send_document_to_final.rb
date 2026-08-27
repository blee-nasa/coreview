# frozen_string_literal: true

# Send document to final review
# input:  1) document to send and 2) role of user that approved document for final review
#         if role is not defined then assume that there is only a final review (i.e. fast-track)
class SendDocumentToFinal
  def initialize(document, role)
    @document = document
    @role = role # either :branch_first, :chair_reviewer or :undefined
  end

  def call
    case @role
    when :branch_first
      @document.status_DS_FIRST_BRANCH_REV_ENDED!
    when :chair_reviewer
      @document.status_DS_REVIEWERS_APPROVED!
    else
      @document.status_DS_REVIEWERS_ASSIGNED!
    end
    @document.create_event(:sent_to_branch_final)
    AttachedFileMailer.with(document: @document, fasttrack: @role == :undefined).notice_to_final.deliver_now
    msg
  end

  private

  def msg
    "The final reviewer, #{ReviewerAttrFinder.new(@document, :branch_final, :name).call}," \
      ' was notified that the document is ready for final review.'
  end
end
