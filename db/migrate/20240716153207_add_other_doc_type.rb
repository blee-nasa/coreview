class AddOtherDocType < ActiveRecord::Migration[7.0]
  def change
    add_column :documents, :other_doc_type, :string
  end
end
