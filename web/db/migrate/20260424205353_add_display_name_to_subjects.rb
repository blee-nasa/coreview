class AddDisplayNameToSubjects < ActiveRecord::Migration[7.0]
  def change
    add_column :subjects, :display_name, :string
  end
end
