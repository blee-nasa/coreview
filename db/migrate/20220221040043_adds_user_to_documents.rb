# frozen_string_literal: true

# Adds user reference to documents model
# for belongs_t/has_many associations
class AddsUserToDocuments < ActiveRecord::Migration[5.2]
  def change
    add_reference :documents, :user, index: true

    Document.all.each do |doc|
      user_id = User.with_role(:corr_author, doc).pluck(:id).last
      doc.update_attribute('user_id', user_id)
    end
  end
end
