class AddOrgAndPhoneToUser < ActiveRecord::Migration[5.2]
  def change
    add_column :users, :org, :string
    add_column :users, :phone, :string
  end
end
