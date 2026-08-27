class AddSubmittedByAuthorToAttachedFiles < ActiveRecord::Migration[5.2]
  def change
    add_column :attached_files, :submitted_by_author, :boolean, :default => false
  end
end
