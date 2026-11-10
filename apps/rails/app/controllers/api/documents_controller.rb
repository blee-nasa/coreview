# frozen_string_literal: true

module Api
  class DocumentsController < ActionController::API
    include ActionController::RequestForgeryProtection
    include DocumentsHelper
    include SessionEtag

    DASHBOARD_MODELS = [Document, AttachedFile, Author, Role, User, Subject, Group, Manager].freeze
    ARCHIVE_MODELS = [Document, AttachedFile, Author, User, Subject, Group, Manager].freeze
    ARCHIVE_PER_PAGE = 15
    ARCHIVE_PARAMS = %i[scope title author year subjectId category contactId page].freeze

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

    def archive
      user = request.env['warden']&.user
      return render json: { error: 'Not signed in' }, status: :unauthorized unless user

      filters = params.permit(*ARCHIVE_PARAMS).to_h.symbolize_keys
      return unless stale?(etag: ['archive-v4', user, session_etag, filters.sort, archive_fingerprint])

      documents = archived_documents(user, filters)
                  .preload(:subject, :user, :authors, attached_files: { my_content_attachment: :blob })
                  .paginate(page: [filters[:page].to_i, 1].max, per_page: ARCHIVE_PER_PAGE)
      managed_ids = FetchManagedDocuments.new(Document.where(id: documents.map(&:id)), user).call.pluck(:id).to_set

      render json: {
        documents: documents.map { |document| archive_document(document, user, managed_ids) },
        page: documents.current_page,
        perPage: ARCHIVE_PER_PAGE,
        totalPages: documents.total_pages,
        totalCount: documents.total_entries,
        filters: {
          years: archive_years(user),
          subjects: Subject.order(:sort).map { |subject| { id: subject.id, name: subject_label(subject) } },
          documentTypes: Document.translated_categories.map { |label, value| { value: value, label: label } },
          contacts: User.order(:name).map { |contact| { id: contact.id, name: contact.name } },
          canManage: user.manages_documents?
        },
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
      table_fingerprint(DASHBOARD_MODELS) + [events_fingerprint] +
        [ActiveRecord::Base.connection.select_rows('SELECT COUNT(*), SUM(user_id), SUM(role_id), SUM(user_id * role_id) FROM users_roles')]
    end

    def archive_fingerprint
      table_fingerprint(ARCHIVE_MODELS) + [events_fingerprint]
    end

    def table_fingerprint(models)
      models.map { |model| model.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)')) }
    end

    def events_fingerprint
      ActiveRecord::Base.connection.select_rows('SELECT COUNT(*), MAX(id), MAX(time_stamp), SUM(e_type) FROM events')
    end

    def archived_documents(user, filters)
      query = {
        title_cont: filters[:title].presence,
        authors_name_cont: filters[:author].presence,
        subject_id_eq: filters[:subjectId].presence,
        user_id_eq: filters[:contactId].presence
      }.compact
      year = filters[:year].to_i
      if year.between?(1, 9999)
        query[:created_at_gteq] = Time.zone.local(year).beginning_of_year
        query[:created_at_lteq] = Time.zone.local(year).end_of_year
      end

      documents = DocumentPolicy::ApprovedScope.new(user, Document).resolve.ransack(query).result(distinct: true)
                          .reorder(date_final_review_complete: :desc, id: :desc)
      documents = documents.where(category: filters[:category]) if filters[:category].present?
      case filters[:scope]
      when 'mine' then documents.submitted_by_user(user)
      when 'managed' then FetchManagedDocuments.new(documents, user).call
      else documents
      end
    end

    def archive_years(user)
      archived_documents(user, {}).reorder(Arel.sql('YEAR(created_at) DESC'))
                                  .distinct.pluck(Arel.sql('YEAR(created_at)'))
    end

    def archive_document(document, user, managed_ids)
      file = document.attached_files.last&.my_content
      file = nil unless file&.attached?
      extension = file&.filename&.extension&.downcase
      relation = if document.user_id == user.id
                   'mine'
                 elsif managed_ids.include?(document.id)
                   'managed'
                 end

      {
        id: document.id,
        title: document.title,
        authors: document.authors.as_json(only: %i[id name]),
        category: document.category,
        subjectId: document.subject_id,
        subject: document.subject && subject_label(document.subject),
        contactId: document.user_id,
        contact: document.user&.name,
        submittedOn: document.created_at.to_date.iso8601,
        completedOn: document.review_ended_or_created_date.in_time_zone('Eastern Time (US & Canada)').to_date.iso8601,
        fileType: extension&.upcase,
        viewPath: extension == 'pdf' ? rails_blob_path(file, disposition: :inline) : nil,
        downloadPath: file ? rails_blob_path(file, disposition: :attachment) : nil,
        relation: relation,
        documentPath: relation ? approved_doc_path(document) : nil,
        formPath: relation ? dl_strives_form_approved_doc_path(document) : nil,
        canDelete: relation.present? && DocumentPolicy.new(user, document).destroy?
      }
    end

    def subject_label(subject)
      I18n.t("activerecord.attributes.document.subject_list.#{subject.name}", default: subject.name.humanize)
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
