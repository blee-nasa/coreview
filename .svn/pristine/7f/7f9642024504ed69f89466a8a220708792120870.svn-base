# frozen_string_literal: true

# Each document references one subject
# Note: I kept getting errors when I first tried to add subject_id as reference
class AddSubjectRefToDocuments < ActiveRecord::Migration[7.0]
  def change
    add_column :documents, :subject_id, :integer
  end
end
