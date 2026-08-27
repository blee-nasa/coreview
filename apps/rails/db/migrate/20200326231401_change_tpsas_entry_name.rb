class ChangeTpsasEntryName < ActiveRecord::Migration[5.2]
  def change
    rename_column :documents,
                  :tpsas_entry,
                  :tpsas_entry_by
  end
end
