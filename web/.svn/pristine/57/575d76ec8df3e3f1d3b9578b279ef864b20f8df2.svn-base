# frozen_string_literal: true

class Review
  def only_final_necessary?(doc)
    [PRESENTATION, ABSTRACT, VIDEO, OTHER].include?(doc.document_type.to_i)
  end

  def first_review?(doc)
    if only_final_necessary?(doc)
      false
    elsif doc.radiation_document?
      doc.date_to_first? && !doc.date_to_final?
    else
      doc.date_to_first? && !doc.date_to_committee?
    end
  end

  def srg_mangmt?(doc)
    doc.first_review? && doc.radiation_document?
  end
end
