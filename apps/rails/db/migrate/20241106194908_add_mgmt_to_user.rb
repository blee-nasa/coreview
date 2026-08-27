# frozen_string_literal: true

# Use enum to define management role of user
class AddMgmtToUser < ActiveRecord::Migration[7.0]
  def change
    add_column :users, :mgmt, :integer

=begin
    User.all.each do |user|
      if user.management
        user.update_attribute(:mgmt, 1)
      elsif user.r_management
        user.update_attribute(:mgmt, 2)
      elsif user.m_management
        user.update_attribute(:mgmt, 3)
      elsif user.c_management
        user.update_attribute(:mgmt, 4)
      elsif user.branch_admin
        user.update_attribute(:mgmt, 5)
      end
    end
=end
  end
end
