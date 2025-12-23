class AddDateToDocuments < ActiveRecord::Migration[5.2]
  def change
    add_column :documents, :date_submitted_to_first, :date
  end
end
