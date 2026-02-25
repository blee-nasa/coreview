# frozen_string_literal: true

# Events that occur during review of document
class Event < ApplicationRecord
  belongs_to :document

  enum :e_type, { sent_to_branch_1st: 1,
                  branch_1st_returned_to_author: 2,
                  sent_to_committee: 3, committee_returned_to_author: 4,
                  sent_to_branch_final: 5, branch_final_returned_to_author: 6,
                  final_review_ends: 7, strives_nf1915_downloaded: 8 }, prefix: true, scopes: false

  def name
    e_type.humanize
  end

  def rad_name
    case e_type
    when :sent_to_branch_1st
      'Sent to SRG mgmt'
    when :branch_1st_returned_to_author
      'SRG mgmt returned to author'
    else
      e_type.humanize
    end
  end
end
