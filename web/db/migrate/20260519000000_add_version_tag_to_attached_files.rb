# frozen_string_literal: true

class AddVersionTagToAttachedFiles < ActiveRecord::Migration[7.0]
  def change
    add_column :attached_files, :version_tag, :integer, null: true
  end
end
