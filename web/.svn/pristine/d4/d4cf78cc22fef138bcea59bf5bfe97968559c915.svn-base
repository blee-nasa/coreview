# frozen_string_literal: true

# Create table of events
# Belongs to documents
# Move datetime from documents table to events table
class CreateEvents < ActiveRecord::Migration[7.0]
  def change
    create_table :events do |t|
      t.integer :e_type
      t.datetime :time_stamp
      t.belongs_to :document
    end
    Document.all.each do |doc|
      Event.create(e_type: 1, time_stamp: doc.date_to_first, document_id: doc.id) if doc.date_to_first
      Event.create(e_type: 2, time_stamp: doc.date_first_to_author, document_id: doc.id) if doc.date_first_to_author
      Event.create(e_type: 3, time_stamp: doc.date_to_committee, document_id: doc.id) if doc.date_to_committee
      if doc.date_committee_to_author
        Event.create(e_type: 4, time_stamp: doc.date_committee_to_author,
                     document_id: doc.id)
      end
      Event.create(e_type: 5, time_stamp: doc.date_to_final, document_id: doc.id) if doc.date_to_final
      Event.create(e_type: 6, time_stamp: doc.date_final_to_author, document_id: doc.id) if doc.date_final_to_author
      if doc.date_final_review_complete
        Event.create(e_type: 7, time_stamp: doc.date_final_review_complete,
                     document_id: doc.id)
      end
      Event.create(e_type: 8, time_stamp: doc.date_NF1676_to_STRIVES, document_id: doc.id) if doc.date_NF1676_to_STRIVES
    end
  end
end
