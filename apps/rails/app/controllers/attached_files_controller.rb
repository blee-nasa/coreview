# frozen_string_literal: true

# Controller for uploading revisions of document to the website
# and sending the new revisions to author or reviewer
class AttachedFilesController < ApplicationController
  before_action :authenticate_user!

  # List the revisions that have been uploaded for document
  def index
    @document = Document.find(params[:document_id])
    @revisions = @document.attached_files.order(created_at: :desc)
    @download_availability = @revisions.to_h do |revision|
      [revision.id, { content: revision.content_file_available?, notes: revision.notes_file_available? }]
    end
  end

  # New revision for document
  def new
    @document = Document.find(params[:document_id])
    @af = AttachedFile.new
  end

  # Revision is uploaded and notification is sent
  def create
    @document = Document.find(params[:document_id])
    authorize @document, :create_attached_file?

    @af = AttachedFile.create(attached_file_params)
    if @document.attached_files << @af
      flash[:notice] = SendRevision.new(@af, @document, current_user).call
      redirect_to @document.user == current_user ? edit_document_path(@document) : document_path(@document)
    else
      render action: :new
    end
  end

  def tag
    @document = Document.find(params[:document_id])
    @af = authorize AttachedFile.find(params[:id]), :tag?
    tag_value = params[:version_tag].presence
    @af.update_column(:version_tag, tag_value ? AttachedFile.version_tags[tag_value] : nil)
    redirect_to document_attached_files_path(@document),
                notice: 'Version tag updated.'
  end

  def destroy
    @document = Document.find(params[:document_id])
    @af = authorize AttachedFile.find params[:id]
    @af.delete_uploads
    @af.destroy
    respond_to do |format|
      format.html do
        redirect_to document_attached_files_path(@document),
                    notice: 'Revision was successfully destroyed.'
      end
      format.json { head :no_content }
    end
  end

  private

  def attached_file_params
    params.require(:attached_file).permit(
      %i[my_context label my_content my_notes user_id _destroy message]
    )
  end
end
