class ChangeDateFormatInDocuments < ActiveRecord::Migration[5.2]
  def up
    change_column :documents, :date_submitted_original, :datetime
    change_column :documents, :date_first_review_to_author, :datetime
    change_column :documents, :date_to_committeee, :datetime
    change_column :documents, :date_to_final, :datetime
    change_column :documents, :date_final_review_to_author, :datetime
    change_column :documents, :date_committee_review_to_author, :datetime
    change_column :documents, :date_final_review_complete, :datetime
    change_column :documents, :date_submitted_to_first, :datetime
    change_column :documents, :date_to_branch, :datetime
  end

  def down
    change_column :documents, :date_submitted_original, :date
    change_column :documents, :date_first_review_to_author, :date
    change_column :documents, :date_to_committeee, :date
    change_column :documents, :date_to_final, :date
    change_column :documents, :date_final_review_to_author, :date
    change_column :documents, :date_committee_review_to_author, :date
    change_column :documents, :date_final_review_complete, :date
    change_column :documents, :date_submitted_to_first, :date
    change_column :documents, :date_to_branch, :date
  end
end
