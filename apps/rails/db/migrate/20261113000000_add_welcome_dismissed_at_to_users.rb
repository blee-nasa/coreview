class AddWelcomeDismissedAtToUsers < ActiveRecord::Migration[7.0]
  def change
    add_column :users, :welcome_dismissed_at, :datetime
  end
end