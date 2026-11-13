# frozen_string_literal: true

# Loads a document the signed-in user may view and renders it for the SPA document page.
module ApiDocumentDetail
  extend ActiveSupport::Concern

  private

  # Responds 404 rather than 403 so the document's existence isn't revealed.
  def find_viewable_document
    @document = Document.find_by(id: params[:document_id] || params[:id])
    return if @document && DocumentPolicy.new(@user, @document).view?

    render json: { error: 'Document not found' }, status: :not_found
  end

  # After a mutation, `document` is null when the user can no longer view it (e.g. a reviewer approving it complete).
  def render_document(notice: nil, status: :ok)
    return render json: document_detail unless notice

    @document.reload
    viewable = DocumentPolicy.new(@user, @document).view?
    render json: { notice: notice, document: viewable ? document_detail : nil }, status: status
  end

  def document_detail
    DocumentDetail.new(@document, @user, self).call.merge(csrfToken: form_authenticity_token)
  end
end
