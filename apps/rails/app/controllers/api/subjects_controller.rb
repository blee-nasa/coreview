# frozen_string_literal: true

module Api
  class SubjectsController < ActionController::API
    include ApiAuthentication
    include DocumentsHelper
    include SessionEtag

    DELETE_BLOCKER_MESSAGES = {
      'documents' => 'Documents use this subject, so it cannot be deleted.',
      'groups' => 'A group covers this subject, so it cannot be deleted.'
    }.freeze

    protect_from_forgery with: :exception, only: %i[create update destroy sort]
    skip_before_action :require_user, only: :index
    before_action :authorize_subject_management, except: :index
    before_action :find_subject, only: %i[update destroy]

    def index
      render json: Subject.order(:sort).map { |subject| { id: subject.id, name: subject.name.humanize } }
    end

    def manage
      return unless stale?(etag: ['subjects-v1', @user, session_etag, subjects_fingerprint])

      render json: { subjects: subjects_json(ordered_subjects), csrfToken: form_authenticity_token }
    end

    def create
      subject = Subject.new(subject_params.merge(sort: Subject.maximum(:sort).to_i + 1))
      if subject.save
        render json: { notice: "#{subject.name} added.", subject: subjects_json([subject]).first }, status: :created
      else
        render json: { error: subject.errors.full_messages.join(', ') }, status: :unprocessable_entity
      end
    end

    def update
      if @subject.update(subject_params)
        render json: { notice: 'Subject updated.', subject: subjects_json([@subject]).first }
      else
        render json: { error: @subject.errors.full_messages.join(', ') }, status: :unprocessable_entity
      end
    end

    def destroy
      blocker = delete_blockers([@subject.id]).find { |_reason, ids| ids.include?(@subject.id) }&.first
      return render json: { error: DELETE_BLOCKER_MESSAGES[blocker] }, status: :unprocessable_entity if blocker

      @subject.destroy!
      head :no_content
    end

    def sort
      ids = Array(params.require(:ids)).map(&:to_i)
      unless ids.uniq.length == ids.length && ids.sort == Subject.order(:id).pluck(:id)
        return render json: { error: 'The subject list has changed. Reload the page and try again.' },
                      status: :unprocessable_entity
      end

      now = Time.current
      Subject.transaction do
        ids.each_with_index { |id, index| Subject.where(id: id).update_all(sort: index + 1, updated_at: now) }
      end
      render json: { notice: 'Subject order saved.', subjects: subjects_json(ordered_subjects) }
    end

    private

    def authorize_subject_management
      render json: { error: 'Not allowed to manage subjects' }, status: :forbidden unless SubjectPolicy.new(@user, Subject).index?
    end

    def find_subject
      @subject = Subject.find_by(id: params[:id])
      render json: { error: 'Subject not found' }, status: :not_found unless @subject
    end

    def subject_params
      params.require(:subject).permit(:name)
    end

    def ordered_subjects
      Subject.order(:sort, :id).to_a
    end

    def subjects_json(subjects)
      blockers = delete_blockers(subjects.map(&:id))
      subjects.map do |subject|
        {
          id: subject.id,
          name: subject.name,
          displayName: document_subject_label(subject),
          deleteBlocker: blockers.find { |_reason, ids| ids.include?(subject.id) }&.first
        }
      end
    end

    def delete_blockers(subject_ids)
      {
        'documents' => Document.where(subject_id: subject_ids).distinct.pluck(:subject_id),
        'groups' => Group.where(subject_id: subject_ids).distinct.pluck(:subject_id)
      }.transform_values(&:to_set)
    end

    def subjects_fingerprint
      [
        Subject.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)'), Arel.sql('SUM(id * COALESCE(sort, 0))')),
        Document.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('SUM(subject_id)')),
        Group.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('SUM(subject_id)'))
      ]
    end
  end
end
