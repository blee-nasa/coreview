# frozen_string_literal: true

# Called after  branch head or group leader assigns reviewers to the document
# Return status message that indicates if the assignment was successful
class NotifyAssignees
  def initialize(document)
    @document = document
  end

  def call
    # there is only a final review
    if only_final? && @document.status_DS_SUBMITTED?
      SendDocumentToFinal.new(@document, :undefined).call

    # this is a multi-stage review and the reviewers have not been notified yet
    elsif @document.status_DS_SUBMITTED?
      @document.subject.name?('Space_Radiation') ? notify_rad : notify

    # previous assignments have been changed
    else
      if @document.first_review? && !@document.roles.pluck(:name).include?('branch_first')
        if only_final?
          SendDocumentToFinal.new(@document, :undefined).call
        else
          @document.subject.name?('Space_Radiation') ? notify_rad : notify
        end
      else
        AttachedFileMailer.with(document: @document).change_notice.deliver_now
        'Reviewers notified of changed assignments'
      end
    end
  end

  private

  def notify
    if @document.roles.pluck(:name).include?('branch_first')
      SendDocumentToFirst.new(@document).call
    else
      SendDocumentToCommittee.new(@document, :branch_first).call
    end
  end

  def notify_rad
    if @document.roles.pluck(:name).include?('chair_reviewer')
      SendDocumentToCommittee.new(@document, :undefined).call
    else
      SendDocumentToFirst.new(@document, :undefined).call
    end
  end

  # It must be fast-track final if the only reviewer assigned is the branch_final
  def only_final?
    @document.roles.pluck(:name).sort == %w[branch_final corr_author]
  end
end
