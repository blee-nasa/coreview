class RemoveColumnsFromUsers < ActiveRecord::Migration[7.0]
  def change
    remove_columns :users, :management, :r_management,
                   :m_management, :c_management, :branch_admin
  end
end
