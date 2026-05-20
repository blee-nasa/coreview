# frozen_string_literal: true

# First reviewer, chair person, or final reviewer approves document
class ApproveDocument
  def initialize(document)
    @doc = document
  end

  def call
    # first reviewer approves document
    if @doc.first_review?
      approval_from_first_reviewer

    # chair approves document
    elsif @doc.editorial_review?
      approval_from_chair

    # final reviewer approves document
    elsif @doc.sent_to_branch_final?
      approval_from_final_reviewer
    end
  end

  def bypass
    return :already_approved if @doc.first_branch_ended?
    approval = approval_from_first_reviewer
    return :error if !approval
    :success
  end

  private

  def approval_from_first_reviewer
    if @doc.my_next.eql?('final')
      SendDocumentToFinal.new(@doc, :branch_first).call
    else
      SendDocumentToCommittee.new(@doc, :branch_first).call
    end
  end

  def approval_from_chair
    if @doc.my_next.eql?('final')
      SendDocumentToFinal.new(@doc, :chair_reviewer).call
    else
      SendDocumentToFirst.new(@doc, :chair_reviewer).call
    end
  end

  def approval_from_final_reviewer
    @doc.status_completed!
    @doc.create_event(:final_review_ends)
    @doc.update_attribute(:date_final_review_complete, Time.now)
    tag_latest_version_branch_approved
    AttachedFileMailer.with(document: @doc).approval_notice.deliver_now
    "The corr. author (#{@doc.user.name}) was notified that" \
      " the review of '#{@doc.title.truncate(30)}' is complete."
  end

  def tag_latest_version_branch_approved
    latest = @doc.attached_files.order(created_at: :desc).first
    latest&.update_column(:version_tag, AttachedFile.version_tags[:branch_approved])
  end
end