# frozen_string_literal: true

# changing document_type to enum called category
# afterwards in mysql do category = document_type for existing records
#  update documents set category = document_type;
class AddCategoryToDocuments < ActiveRecord::Migration[7.0]
  def change
    add_column :documents, :category, :integer
  end
end
