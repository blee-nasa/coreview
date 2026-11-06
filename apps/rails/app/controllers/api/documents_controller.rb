# frozen_string_literal: true

module Api
  class DocumentsController < ActionController::API
    include ActionController::RequestForgeryProtection
    include DocumentsHelper
    include SessionEtag

    DASHBOARD_MODELS = [Document, AttachedFile, Author, Role, User, Subject, Group, Manager].freeze

    protect_from_forgery with: :exception, only: %i[create destroy]

    rescue_from ArgumentError do |error|
      render json: { error: error.message }, status: :unprocessable_entity
    end

    rescue_from ActionController::InvalidAuthenticityToken do
      render json: { error: 'Your session has expired. Reload the page and try again.' }, status: :unprocessable_entity
    end

    def index
      user = request.env['warden']&.user
      return render json: { error: 'Not signed in' }, status: :unauthorized unless user

      documents = Document.includes(:authors).order(created_at: :desc, id: :desc)
      render json: documents.as_json(only: %i[id title], include: { authors: { only: %i[id name] } })
    end

    def dashboard
      user = request.env['warden']&.user
      return render json: { error: 'Not signed in' }, status: :unauthorized unless user
      return unless stale?(etag: [user, session_etag, dashboard_fingerprint])

      groups = DocumentDashboard.new(user).call
      render json: {
        assigned: groups[:assigned].map { |document| dashboard_document(document, user) },
        submitted: groups[:submitted].map { |document| dashboard_document(document, user) },
        managed: groups[:managed].map { |document| dashboard_document(document, user) },
        pendingAssignment: groups[:pending_assignment].map { |document| dashboard_document(document, user) },
        canManage: groups[:can_manage],
        groupLeader: groups[:group_leader],
        csrfToken: form_authenticity_token
      }
    end

    def new
      user = request.env['warden']&.user
      return render json: { error: 'Not signed in' }, status: :unauthorized unless user
      return unless stale?(etag: [session_etag, Subject.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)'))])

      render json: {
        documentTypes: Document.translated_categories.map { |label, value| { value: value, label: label } },
        subjects: Subject.order(:sort).map { |subject| { id: subject.id, name: subject.name.humanize } },
        availabilityTypes: availability_types.map(&:strip),
        csrfToken: form_authenticity_token
      }
    end

    def destroy
      user = request.env['warden']&.user
      return render json: { error: 'Not signed in' }, status: :unauthorized unless user

      document = Document.find_by(id: params[:id])
      return render json: { error: 'Document not found' }, status: :not_found unless document
      return render json: { error: 'Not allowed to delete this document' }, status: :forbidden unless DocumentPolicy.new(user, document).destroy?

      unless document.status_DS_SUBMITTED? || document.status_completed?
        AttachedFileMailer.with(document: document, user: user).withdrawal_notice.deliver_now
      end
      document.destroy!
      head :no_content
    end

    def create
      user = request.env['warden']&.user
      return render json: { error: 'Not signed in' }, status: :unauthorized unless user

      authors = parsed_authors
      if authors.any? { |author| author['name'].blank? }
        return render json: { error: 'Every author needs a name' }, status: :unprocessable_entity
      end

      document = Document.new(document_params)
      document.authors_attributes = authors
      document.attached_files_attributes = [{ my_content: params[:file] }]

      if SubmitDocument.new(document, user).call
        render json: { id: document.id }, status: :created
      else
        render json: { error: document.errors.full_messages.join(', ') }, status: :unprocessable_entity
      end
    end

    private

    # Cheap aggregates over every table the dashboard reads; any insert, update, or delete changes them.
    def dashboard_fingerprint
      connection = ActiveRecord::Base.connection
      DASHBOARD_MODELS.map { |model| model.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)')) } +
        [connection.select_rows('SELECT COUNT(*), MAX(id), MAX(time_stamp), SUM(e_type) FROM events'),
         connection.select_rows('SELECT COUNT(*), SUM(user_id), SUM(role_id), SUM(user_id * role_id) FROM users_roles')]
    end

    def dashboard_document(document, user)
      policy = DocumentPolicy.new(user, document)
      path = if policy.edit?
               edit_document_path(document)
             elsif policy.show?
               document_path(document)
             end
      revision_date = document.attached_files.last&.created_at
      formatted_date = if revision_date
                         format = revision_date < Time.zone.local(2022, 3, 1) ? '%-m/%d/%y' : '%-m/%d/%y, %I:%M %p'
                         revision_date.in_time_zone('Eastern Time (US & Canada)').strftime(format)
                       end

      {
        id: document.id,
        title: document.title,
        authors: document.authors.as_json(only: %i[id name]),
        stage: DocumentStatus.new(document, true).call,
        category: document.category,
        contact: document.user.name,
        lastRevised: formatted_date,
        dueDate: document.date_due&.iso8601,
        submittedOn: document.created_at.to_date.iso8601,
        roles: my_roles(document, user),
        documentPath: path,
        assignmentPath: AssignmentPolicy.new(user, document).edit? ? edit_assignment_path(document) : nil,
        canDelete: !!policy.destroy?
      }
    end

    def parsed_authors
      JSON.parse(params[:authors].presence || '[]')
        .map { |author| author.slice('name', 'affiliation', 'extension', 'email', 'user_id') }
    rescue JSON::ParserError
      []
    end

    def document_params
      params.permit(
        :title, :wbs, :subject_id, :conference_name, :conference_location,
        :date_conference, :presenter, :availability, :date_due,
        :other, :notes, :other_doc_type, :category
      )
    end
  end
end
