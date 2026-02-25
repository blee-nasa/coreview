# frozen_string_literal: true

require 'strives_form'

# Displays Documents with completed reviews
class ApprovedDocsController < ApplicationController
  before_action :authenticate_user!
  respond_to :html, :json

  # Called when "List completed" is selected from the navbar
  def index
    result = build_query(policy_scope(Document))

    @submitted_by_user = result.submitted_by_user(current_user)
    @managed_by_user = managed_documents_for(result)
                       .paginate(page: params[:managed_page], per_page: 15)
  end

  def show
    @document = Document.find_by_id(params[:id])
    authorize @document, :show_approved?

    unless @document
      redirect_to approved_docs_path, alert: 'Document not found.'
    end
  end

  def dl_strives_form
    doc = Document.find_by(id: params[:id])

    unless doc
      redirect_to approved_docs_path, alert: 'Document not found.'
      return
    end

    strives_form = ::StrivesForm.new
    filepath = strives_form.create(doc)

    if File.exist?(filepath)
      pdf_data = File.read(filepath)
      send_data pdf_data,
                filename: 'strives_NF195.pdf',
                type: 'application/pdf',
                disposition: 'attachment'
    else
      redirect_to approved_docs_path, alert: 'Strives form not available.'
    end
  end

  def destroy
    @document = Document.find_by_id(params[:id])

    if @document
      authorize @document
      @document.destroy
      redirect_to approved_docs_path, notice: 'Document deleted.'
    else
      redirect_to approved_docs_path, alert: 'Document not found.'
    end
  end

  private

  # Custom scope for only approved documents
  def policy_scope(scope)
    DocumentPolicy::ApprovedScope.new(current_user, scope).resolve
  end

  def build_query(scope)
    @qsort = scope.ransack(params[:q])
    @qsort.result
  end

  def managed_documents_for(result)
    FetchManagedDocuments.new(result, current_user).call
  end
end
