class CreateAttachedFiles < ActiveRecord::Migration[5.2]
  def change
    create_table :attached_files do |t|
      t.string :label
      t.belongs_to :document, index: true
      t.timestamps
    end
  end
end
