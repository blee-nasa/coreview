class AddBranchAdminToUsers < ActiveRecord::Migration[5.2]
  def change
    #(after the final approval, the branch admin will be sent all information if the Branch to enter TPSAS is selected
    add_column :users, :branch_admin, :boolean, :default => false
  end
end