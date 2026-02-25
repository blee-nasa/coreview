class RemoveColumnsFromDocuments < ActiveRecord::Migration[7.0]
  def change
    remove_columns :documents, :date_to_first, :date_first_to_author,
                   :date_to_committee,
                   :date_committee_to_author,
                   :date_to_branch,
                   :date_final_to_author,
                   :date_NF1676_to_STRIVES,
                   :date_to_final,
                   :strives_entry_by,
                   :subject_category, :document_type
  end
end
