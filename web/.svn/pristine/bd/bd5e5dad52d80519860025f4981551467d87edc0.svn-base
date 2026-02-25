# frozen_string_literal: true

# Helper methods for views in attached_file directory
module AttachedFilesHelper
  # returns a path for back button on index page
  def back_path(user, doc)
    if doc.status_completed?
      approved_docs_path
    elsif user.id == doc.user_id
      edit_document_path(doc)
    else
      document_path(doc)
    end
  end

  def send_to_author_or_reviewer(user, doc)
    user.author?(doc) ? 'reviewer' : 'author'
  end
end
