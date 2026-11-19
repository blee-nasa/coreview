# frozen_string_literal: true

module Api
  class DocumentsController < ActionController::API
    include ApiAuthentication
    include ApiDocumentDetail
    include DocumentsHelper
    include SessionEtag

    DASHBOARD_MODELS = [Document, AttachedFile, Author, Role, User, Subject, Group, Manager].freeze
    ARCHIVE_MODELS = [Document, AttachedFile, Author, User, Subject, Group, Manager].freeze
    DETAIL_MODELS = [Role, User, Subject, Group, Manager].freeze
    ARCHIVE_PER_PAGE = 15
    ARCHIVE_PARAMS = %i[scope title author year subjectId category contactId page].freeze

    protect_from_forgery with: :exception, only: %i[create update destroy approve redact]
    before_action :find_viewable_document, only: %i[show update approve redact]

    rescue_from ArgumentError do |error|
      render json: { error: error.message }, status: :unprocessable_entity
    end

    def index
      documents = Document.includes(:authors).order(created_at: :desc, id: :desc)
      render json: documents.as_json(only: %i[id title], include: { authors: { only: %i[id name] } })
    end

    def import_sources
      return unless stale?(etag: ['import-sources-v1', @user, dashboard_fingerprint])

      documents = Document.preload(:authors, subject: { group: :users }).order(created_at: :desc, id: :desc)
                          .select { |document| DocumentPolicy.new(@user, document).view? }
      render json: documents.as_json(only: %i[id title], include: { authors: { only: %i[id name] } })
    end

    def assignable
      return unless stale?(etag: ['assignable-v1', @user, dashboard_fingerprint])

      documents = AssignmentPolicy::Scope.new(@user, Document).resolve
      return render json: [] unless documents

      documents = documents.preload(*AssignableDocument::PRELOADS)
      render json: documents.map { |document| AssignableDocument.new(document).call }
    end

    def dashboard
      return unless stale?(etag: ['dashboard-v3', @user, session_etag, dashboard_fingerprint])

      groups = DocumentDashboard.new(@user).call
      documents = groups.values_at(:assigned, :submitted, :managed, :pending_assignment).flat_map(&:to_a)
      ActiveRecord::Associations::Preloader.new(records: documents, associations: :subject).call
      render json: {
        assigned: groups[:assigned].map { |document| dashboard_document(document) },
        submitted: groups[:submitted].map { |document| dashboard_document(document) },
        managed: groups[:managed].map { |document| dashboard_document(document) },
        pendingAssignment: groups[:pending_assignment].map { |document| dashboard_document(document) },
        canManage: groups[:can_manage],
        groupLeader: groups[:group_leader],
        csrfToken: form_authenticity_token
      }
    end

    def archive
      filters = params.permit(*ARCHIVE_PARAMS).to_h.symbolize_keys
      return unless stale?(etag: ['archive-v5', @user, session_etag, filters.sort, archive_fingerprint])

      documents = archived_documents(filters)
                  .preload(:subject, :user, :authors, attached_files: { my_content_attachment: :blob })
                  .paginate(page: [filters[:page].to_i, 1].max, per_page: ARCHIVE_PER_PAGE)
      managed_ids = FetchManagedDocuments.new(Document.where(id: documents.map(&:id)), @user).call.pluck(:id).to_set

      render json: {
        documents: documents.map { |document| archive_document(document, managed_ids) },
        page: documents.current_page,
        perPage: ARCHIVE_PER_PAGE,
        totalPages: documents.total_pages,
        totalCount: documents.total_entries,
        filters: {
          years: archive_years,
          subjects: Subject.order(:sort).map { |subject| { id: subject.id, name: document_subject_label(subject) } },
          documentTypes: Document.translated_categories.map { |label, value| { value: value, label: label } },
          contacts: User.order(:name).map { |contact| { id: contact.id, name: contact.name } },
          canManage: @user.manages_documents?
        },
        csrfToken: form_authenticity_token
      }
    end

    def show
      render_document if stale?(etag: ['document-v2', @user, session_etag, detail_fingerprint])
    end

    def new
      return unless stale?(etag: [session_etag, Subject.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)'))])

      render json: {
        documentTypes: Document.translated_categories.map { |label, value| { value: value, label: label } },
        subjects: Subject.order(:sort).map { |subject| { id: subject.id, name: subject.name.humanize } },
        availabilityTypes: availability_types.map(&:strip),
        csrfToken: form_authenticity_token
      }
    end

    def approve
      return forbidden('Not allowed to approve this document') unless DocumentPolicy.new(@user, @document).approve?

      render_document(notice: ApproveDocument.new(@document).call)
    end

    # The subject can't change after submission; authors are replaced with the submitted list.
    def update
      return forbidden('Not allowed to edit this document') unless DocumentPolicy.new(@user, @document).edit?

      authors = parsed_authors
      if authors.empty? || authors.any? { |author| author['name'].blank? }
        return render json: { error: 'Every author needs a name' }, status: :unprocessable_entity
      end

      @document.assign_attributes(document_params.except(:subject_id))
      @document.authors_attributes = @document.authors.map { |author| { id: author.id, _destroy: true } } + authors
      if @document.save
        render_document(notice: 'Document updated.')
      else
        render json: { error: @document.errors.full_messages.join(', ') }, status: :unprocessable_entity
      end
    end

    def redact
      return forbidden('Not allowed to redact this document') unless DocumentPolicy.new(@user, @document).redact?

      @document.redact_files
      render_document(notice: 'The document files were redacted and are no longer available to download.')
    end

    def destroy
      document = Document.find_by(id: params[:id])
      return render json: { error: 'Document not found' }, status: :not_found unless document
      return forbidden('Not allowed to delete this document') unless DocumentPolicy.new(@user, document).destroy?

      unless document.status_DS_SUBMITTED? || document.status_completed?
        AttachedFileMailer.with(document: document, user: @user).withdrawal_notice.deliver_now
      end
      document.destroy!
      head :no_content
    end

    def create
      authors = parsed_authors
      if authors.any? { |author| author['name'].blank? }
        return render json: { error: 'Every author needs a name' }, status: :unprocessable_entity
      end

      document = Document.new(document_params)
      document.authors_attributes = authors
      document.attached_files_attributes = [{ my_content: params[:file] }]

      if SubmitDocument.new(document, @user).call
        render json: { id: document.id }, status: :created
      else
        render json: { error: document.errors.full_messages.join(', ') }, status: :unprocessable_entity
      end
    end

    private

    # Cheap aggregates over every table the dashboard reads; any insert, update, or delete changes them.
    def dashboard_fingerprint
      table_fingerprint(DASHBOARD_MODELS) + [events_fingerprint, users_roles_fingerprint]
    end

    def archive_fingerprint
      table_fingerprint(ARCHIVE_MODELS) + [events_fingerprint]
    end

    # Version tags and redactions skip updated_at, so tags and attachment rows are fingerprinted directly.
    def detail_fingerprint
      file_ids = @document.attached_files.ids
      [
        @document,
        @document.events.unscope(:order).pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(id)'), Arel.sql('MAX(time_stamp)'), Arel.sql('SUM(e_type)')),
        @document.attached_files.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)'), Arel.sql('SUM(COALESCE(version_tag, 0) * id)')),
        ActiveStorage::Attachment.where(record_type: 'AttachedFile', record_id: file_ids).pick(Arel.sql('COUNT(*)'), Arel.sql('SUM(id)')),
        @document.authors.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)')),
        users_roles_fingerprint
      ] + table_fingerprint(DETAIL_MODELS)
    end

    def table_fingerprint(models)
      models.map { |model| model.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)')) }
    end

    def events_fingerprint
      ActiveRecord::Base.connection.select_rows('SELECT COUNT(*), MAX(id), MAX(time_stamp), SUM(e_type) FROM events')
    end

    def users_roles_fingerprint
      ActiveRecord::Base.connection.select_rows('SELECT COUNT(*), SUM(user_id), SUM(role_id), SUM(user_id * role_id) FROM users_roles')
    end

    def forbidden(message)
      render json: { error: message }, status: :forbidden
    end

    def archived_documents(filters)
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

      documents = DocumentPolicy::ApprovedScope.new(@user, Document).resolve.ransack(query).result(distinct: true)
                          .reorder(date_final_review_complete: :desc, id: :desc)
      documents = documents.where(category: filters[:category]) if filters[:category].present?
      case filters[:scope]
      when 'mine' then documents.submitted_by_user(@user)
      when 'managed' then FetchManagedDocuments.new(documents, @user).call
      else documents
      end
    end

    def archive_years
      archived_documents({}).reorder(Arel.sql('YEAR(created_at) DESC'))
                            .distinct.pluck(Arel.sql('YEAR(created_at)'))
    end

    def archive_document(document, managed_ids)
      file = document.attached_files.last&.my_content
      file = nil unless file&.attached?
      extension = file&.filename&.extension&.downcase
      relation = if document.user_id == @user.id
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
        subject: document.subject && document_subject_label(document.subject),
        contactId: document.user_id,
        contact: document.user&.name,
        submittedOn: document.created_at.to_date.iso8601,
        completedOn: document.review_ended_or_created_date.in_time_zone('Eastern Time (US & Canada)').to_date.iso8601,
        fileType: extension&.upcase,
        viewPath: extension == 'pdf' ? rails_blob_path(file, disposition: :inline) : nil,
        downloadPath: file ? rails_blob_path(file, disposition: :attachment) : nil,
        relation: relation,
        canView: relation.present?,
        formPath: relation ? dl_strives_form_approved_doc_path(document) : nil,
        canDelete: relation.present? && DocumentPolicy.new(@user, document).destroy?
      }
    end

    def dashboard_document(document)
      policy = DocumentPolicy.new(@user, document)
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
        subject: document.subject && document_subject_label(document.subject),
        lastRevised: formatted_date,
        dueDate: document.date_due&.iso8601,
        submittedOn: document.created_at.to_date.iso8601,
        roles: my_roles(document, @user),
        canView: !!policy.view?,
        assignmentPath: AssignmentPolicy.new(@user, document).edit? ? edit_assignment_path(document) : nil,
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
