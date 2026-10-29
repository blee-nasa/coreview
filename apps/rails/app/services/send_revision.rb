# frozen_string_literal: true

# If document revision is submitted by corr. author
#    Notify appropriate reviewer
# Else if document is submitted by reviewer
#    Notify the corr. author
class SendRevision
  def initialize(revision, document, user)
    @revision = revision
    @document = document
    @user = user
  end

  def call
    return 'Error: document cannot be revised once its review is ended.' if @document.status_completed? && @document.user_id != @user.id

    @revision.create_label(@user)
    # DS_REVIEWERS_APPROVED means committee-approved and still in review, not finally approved
    if @document.status_completed?
      SendRevisionAfterApproval.new(@revision, @document).call
    elsif @revision.submitted_by_author
      @document.status_DS_SUBMITTED? ? msg : SendRevisionToReviewer.new(@revision, @document).call
    else
      SendRevisionToAuthor.new(@revision, @document, @user).call
    end
  end

  private

  def msg
    'Your revision is submitted'
  end
end
