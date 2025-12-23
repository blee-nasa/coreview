class ChangeMgmtToBoolean < ActiveRecord::Migration[7.0]
  def change
    change_column :users, :mgmt, :boolean
  end
end
