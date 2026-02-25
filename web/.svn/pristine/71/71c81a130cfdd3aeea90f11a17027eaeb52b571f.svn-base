# frozen_string_literal: true

# Called after document is submitted by corresponding author
class SubmitDocument
  def initialize(document, user)
    @document = document
    @corr_author = user
  end

  def call
    @document.user_id = @corr_author.id
    if @document.save
      @document.status_DS_SUBMITTED!
      @document.attached_files.first.create_label(@corr_author)
      @corr_author.add_role :corr_author, @document
      AttachedFileMailer.with(document: @document).submission_notice.deliver_now
      true
    else
      false
    end
  end
end
