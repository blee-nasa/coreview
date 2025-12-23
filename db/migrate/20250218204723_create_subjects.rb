# frozen_string_literal: true

# Document Subjects - a subject is selected for each document
class CreateSubjects < ActiveRecord::Migration[7.0]
  def change
    create_table :subjects do |t|
      t.string :name
      t.integer :sort

      t.timestamps
    end
  end
end
