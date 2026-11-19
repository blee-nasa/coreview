# frozen_string_literal: true

module Api
  class AssignmentsController < ActionController::API
    include ApiAuthentication
    include SessionEtag

    MAX_MEMBERS = 5
    USER_FIELDS = %i[id name email org active].freeze

    protect_from_forgery with: :exception, only: %i[update]
    before_action :find_assignable_document

    def show
      return unless stale?(etag: ['assignment-v1', @user, session_etag, fingerprint])

      render json: assignment_payload
    end

    def update
      member_ids = Array(params[:memberIds]).compact_blank
      if member_ids.length > MAX_MEMBERS
        return render json: { error: "A committee can have at most #{MAX_MEMBERS} members besides the chair" },
                      status: :unprocessable_entity
      end

      assignment = Assignment.new(
        doc_id: @document.id,
        branch_first_id: params[:firstReviewerId].presence,
        chair_id: params[:chairId].presence,
        branch_final_id: params[:finalReviewerId].presence,
        **member_ids.each_with_index.to_h { |id, index| [:"member#{index + 1}_id", id] }
      )
      unless assignment.valid?
        return render json: { error: assignment.errors.full_messages.join(', ') }, status: :unprocessable_entity
      end

      notice = AssignReviewersToDocument.new(assignment).call ? NotifyAssignees.new(@document).call : 'Reviewers not changed.'
      @document = Document.preload(*AssignableDocument::PRELOADS).find(@document.id)
      render json: { notice: notice, assignment: assignment_payload, document: AssignableDocument.new(@document).call }
    end

    private

    # Responds 404 rather than 403 so the document's existence isn't revealed.
    def find_assignable_document
      @document = AssignmentPolicy::Scope.new(@user, Document).resolve&.find_by(id: params[:document_id])
      render json: { error: 'Document not found' }, status: :not_found unless @document
    end

    def assignment_payload
      assignment = CreateAssignmentFromDocument.new(@document).call
      {
        reviewPhase: review_phase,
        firstReviewerId: assignment.branch_first_id,
        chairId: assignment.chair_id,
        memberIds: assignment.member_ids,
        finalReviewerId: assignment.branch_final_id,
        users: User.order(:name).as_json(only: USER_FIELDS),
        csrfToken: form_authenticity_token
      }
    end

    # Mirrors the legacy assignments/edit page: stages that have ended can't be reassigned.
    def review_phase
      if @document.editorial_review_ended?
        'final'
      elsif @document.first_branch_ended?
        'committee'
      else
        'initial'
      end
    end

    def fingerprint
      [
        @document,
        @document.events.unscope(:order).pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(id)')),
        User.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)')),
        ActiveRecord::Base.connection.select_rows(
          'SELECT COUNT(*), SUM(user_id), SUM(role_id), SUM(user_id * role_id) FROM users_roles'
        )
      ]
    end
  end
end
