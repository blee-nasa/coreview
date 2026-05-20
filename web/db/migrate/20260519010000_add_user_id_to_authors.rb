# frozen_string_literal: true

class AddUserIdToAuthors < ActiveRecord::Migration[7.0]
  def change
    add_reference :authors, :user, null: true, foreign_key: true
  end
end
