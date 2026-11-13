class AddSpaOptOutToUsers < ActiveRecord::Migration[6.0]
  def change
    add_column :users, :spa_opt_out, :boolean, default: false, null: false
  end
end