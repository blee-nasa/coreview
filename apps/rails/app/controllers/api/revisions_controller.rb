# frozen_string_literal: true

module Api
  class RevisionsController < ActionController::API
    include ApiAuthentication
    include ApiDocumentDetail

    protect_from_forgery with: :exception
    before_action :find_viewable_document

    def create
      unless DocumentPolicy.new(@user, @document).create_attached_file?
        return render json: { error: 'Not allowed to upload a revision' }, status: :forbidden
      end

      revision = @document.attached_files.build(
        my_content: uploaded_file(:content),
        my_notes: uploaded_file(:notes),
        message: params[:message].to_s
      )
      return render json: { error: revision.errors.full_messages.join(', ') }, status: :unprocessable_entity unless revision.save

      render_document(notice: SendRevision.new(revision, @document, @user).call, status: :created)
    end

    def update
      revision = @document.attached_files.find_by(id: params[:id])
      return render json: { error: 'Revision not found' }, status: :not_found unless revision
      return render json: { error: 'Not allowed to tag this revision' }, status: :forbidden unless AttachedFilePolicy.new(@user, revision).tag?

      tag = params[:versionTag].presence
      if tag && !AttachedFile.version_tags.key?(tag)
        return render json: { error: 'Unknown version tag' }, status: :unprocessable_entity
      end

      # Skips validation: redacted revisions no longer satisfy the attachment requirement.
      revision.update_columns(version_tag: tag && AttachedFile.version_tags[tag], updated_at: Time.current)
      render_document(notice: 'Version tag updated.')
    end

    private

    def uploaded_file(key)
      file = params[key]
      file if file.is_a?(ActionDispatch::Http::UploadedFile)
    end
  end
end
