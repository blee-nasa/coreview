class AddLf99SubmittedToDocuments < ActiveRecord::Migration[5.2]
  def change
    #(after the final approval, the branch admin will be sent all information if the Branch to enter TPSAS is selected
    add_column :documents, :LF99_submitted_to_TPSAS, :boolean, :default => false
    add_column :documents, :date_conference, :date
  end
end
