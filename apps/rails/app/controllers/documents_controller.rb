# frozen_string_literal: true

# Controller for documents that are either in-review or newly submitted
class DocumentsController < ApplicationController
  before_action :authenticate_user!
  before_action :set_document, only: %i[edit update show destroy approve redact]

  # Called when "List in-review" is selected from the main menu
  def index
    @qsort = policy_scope(Document).ransack(params[:q])
    result = @qsort.result

    @submitted_by_user = result.submitted_by_user(current_user)
    @assigned_to_user = result.select { |doc| reviewer_of_doc?(doc, current_user) }
    @managed_by_user = FetchManagedDocuments.new(result, current_user).call - @assigned_to_user
    @pending_assignment = if current_user.branch_mgmt? || current_user.group_leader?
                            AssignmentPolicy::Scope.new(current_user, Document).resolve
                              .select { |doc| doc.status_DS_SUBMITTED? }
                          else
                            []
                          end
  end

  # Called when "Submit new document" is selected from the main menu
  def new
    @document = authorize Document.new
    @document.attached_files.build
    @document.authors.build(
      name: current_user.name,
      affiliation: current_user.org,
      extension: current_user.phone,
      email: current_user.email,
      user_id: current_user.id
    )
  end

  # Called when form for new document is submitted
  def create
    @document = authorize Document.new(document_params)
    if SubmitDocument.new(@document, current_user).call
      redirect_to documents_path, notice: "#{@document.org_name} management has been notified of your submission."
    else
      @document.attached_files.build if @document.attached_files.empty?
      render :new
    end
  end

  def edit
    # @document is already set by before_action
  end

  def update
    if @document.update(document_params)
      redirect_to documents_path, notice: 'Update was successful.'
    else
      render :edit
    end
  end

  def show
    # @document is already set by before_action
  end

  def destroy
    unless @document.status_DS_SUBMITTED? || @document.status_completed?
      AttachedFileMailer.with(document: @document, user: current_user).withdrawal_notice.deliver_now
      flash[:notice] = %(The document titled '#{@document.title}' was deleted from DDTRB's Document Review.)
    end
    @document.destroy
    redirect_to documents_path, notice: 'Document deleted successfully.'
  end

  # Approve document based on user role and document state
  def approve
    flash[:notice] = ApproveDocument.new(@document).call
    redirect_to @document.status_completed? ? approved_docs_path : documents_path
  end

  def redact
    authorize @document, :redact?
    @document.redact_files
    redirect_to document_attached_files_path(@document),
                notice: 'The document files were redacted and are no longer available to download.'
  end

  private

  def document_params
    params.require(:document).permit(
      :title, :wbs, :subject_id, :conference_name, :conference_location,
      :date_conference, :presenter, :availability, :status, :date_due,
      :other, :notes, :my_select, :other_doc_type, :category,
      authors_attributes: %i[name affiliation extension email user_id _destroy id],
      attached_files_attributes: %i[label my_content my_notes user_id _destroy]
    )
  end

  def set_document
    @document = authorize Document.find_by(id: params[:id])
    redirect_to documents_path, alert: 'Document not found' unless @document
  end

  def reviewer_of_doc?(doc, user)
    role_to_status = {
      branch_final: doc.sent_to_branch_final?,
      branch_first: doc.first_review?,
      chair_reviewer: doc.editorial_review?,
      member_reviewer: doc.editorial_review?
    }

    # Check if the user has the required role for the document status
    role_to_status.any? { |role, status| user.has_role?(role, doc) && status }
  end
end
