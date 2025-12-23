class CreateAuthors < ActiveRecord::Migration[5.2]
  def change
    create_table :authors do |t|
      t.belongs_to :document, index: true
      t.string :name
      t.string :affiliation
      t.string :extension
      t.string :email

      t.timestamps
    end
  end
end
