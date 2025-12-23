class CreateDocuments < ActiveRecord::Migration[5.2]

  def change

    create_table :documents do |t|

      t.string :title
      t.string :wbs
      t.string :subject
      t.string :other
      t.integer :document_type
      t.string :conference_name
      t.string :conference_location
      t.date :conference_date
      t.string :presenter
      t.string :availability
      t.integer :status
      t.string :document_type
      t.text :notes

      t.date :date_due  #conference date or other deadline
      t.date :date_submitted_original  #date original submitted
      t.date :date_first_review_to_author #date first_review_returned to author
      t.date :date_to_committeee #date submitted to editorial committee
      t.date :date_committee_review_to_author #committe review returned to author
      t.date :date_final_review_complete # committee chair completion final review
      t.date :date_to_branch #revised document to branch
      t.date :date_final_review_to_author #final review and/or approved document returned to author
      t.date :date_LF99_to_TPSAS

      t.timestamps
    end
  end

end