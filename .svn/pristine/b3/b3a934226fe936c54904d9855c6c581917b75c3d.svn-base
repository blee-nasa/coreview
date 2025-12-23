# frozen_string_literal: true

# Notifies first reviewer that document is ready for the first review
class SendDocumentToFirst
  def initialize(document, role = :undefined)
    @document = document
    @role = role
  end

  def call
    if @role == :chair_reviewer
      @document.status_DS_REVIEWERS_APPROVED!
    else
      @document.status_DS_REVIEWERS_ASSIGNED!
    end
    @document.create_event(:sent_to_branch_1st)
    AttachedFileMailer.with(document: @document).notice_to_first.deliver_now
    msg
  end

  private

  def msg
    "The #{@document.subject.name?('Space_Radiation') ? 'SRG mgmt' : 'first'} reviewer"\
    ", #{ReviewerAttrFinder.new(@document, :branch_first, :name).call}, "\
    'was notified that the document is ready for review.'
  end
end
