# frozen_string_literal: true

# Return label that identifies which stage that document is in the review process:
#  'Submitted' if document was submitted to the website but no reviewers have been assigned to it
#  'First'   if  document has been sent to 1st reviewer but the 1st reviewer has not approved for next stage.
#  'Committee'  if document has been sent to chair & committed members but chair has not approved document.
#  'Final branch' if document was sent to the final reviewer by either the first reviewer or the committee chair
#  'Fast-track' if  only a final reviewer was assigned to review the document
#  'SRG committee' applies only to radiation documents. The SRG review process differs from the standard in that
#      the editorial committee precedes  review by srg group leader.
#  'SRG mgmt' applies only to radiation documents. This label is returned if document was submitted to SRG group leader
#       for review and document has not yet been approved for final review
#   'DDTRB review ended' if final reviewer has approved the document

class DocumentStatus
  def initialize(document, abbreviate = true)
    @doc = document
    @abbreviate = abbreviate
  end

  def call
    if @doc.status_completed?
      @abbreviate ? 'Completed' : 'DDTR review ended'
    elsif @doc.status_DS_SUBMITTED?
      'Submitted'
    elsif only_final?
      @abbreviate ? 'FastTrack' : 'Fast-track branch final'
    elsif @doc.sent_to_branch_final?
      @abbreviate ? 'Final branch' : 'Final branch review'
    else
      @doc.subject.name?('Space_Radiation') ? r_status : x_status
    end
  end

  private

  def r_status
    if @doc.first_review?
      @abbreviate ? 'SRG mgmt' : 'SRG mgmt review'
    else
      @abbreviate ? 'SRG Committee' : 'SRG Committee review'
    end
  end

  def x_status
    if @doc.first_review?
      @abbreviate ? 'First branch' : 'First branch review'
    else
      @abbreviate ? 'Committee' : 'Editorial committee'
    end
  end

  # It must be fast-track final if the only reviewer assigned is the branch_final
  def only_final?
    @doc.roles.pluck(:name).sort.eql?(%w[corr_author branch_final].sort)
  end
end
