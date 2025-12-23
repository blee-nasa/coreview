class ChangeColumnNames < ActiveRecord::Migration[5.2]

  def change
    rename_column :documents,
                          :tpsas_entry_by,
                          :strives_entry_by
    rename_column :documents,
                  :LF99_submitted_to_TPSAS,
                  :submitted_to_strives
    rename_column :documents,
                  :date_LF99_to_TPSAS,
                  :date_NF1676_to_STRIVES
  end

end
