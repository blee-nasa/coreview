# frozen_string_literal: true

# Rename some of the date columns in documents
class ChangeDateNamesInDocuments < ActiveRecord::Migration[5.2]
  def change
    rename_column :documents, :date_submitted_original,
                  :date_to_first
    rename_column :documents, :date_first_review_to_author,
                  :date_first_to_author
    rename_column :documents, :date_to_committeee,
                  :date_to_committee
    rename_column :documents, :date_final_review_to_author,
                  :date_final_to_author
    rename_column :documents, :date_committee_review_to_author,
                  :date_committee_to_author
=begin

    Document.all.each do |doc|
      if doc.date_to_final && doc.date_to_branch && doc.date_to_branch > doc.date_to_final
        doc.update_attribute(:date_to_final, doc.date_to_branch)
      end

      if doc.date_submitted_to_first && doc.date_to_first && doc.date_submitted_to_first > doc.date_to_first
        doc.update_attribute(:date_to_first, doc.date_submitted_to_first)
      end
    end
=end
  end
end

# Should be able to delete doc.date_to_branch
# & date_submitted_to_first eventually
