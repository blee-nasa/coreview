# frozen_string_literal: true

module Api
  class GroupsController < ActionController::API
    include ApiAuthentication
    include DocumentsHelper
    include SessionEtag

    FINGERPRINT_MODELS = [Group, Subject, User, Document].freeze
    DELETE_BLOCKER_MESSAGES = {
      'reviews' => 'Documents in this group\'s subject are still in review, so it cannot be deleted.'
    }.freeze

    protect_from_forgery with: :exception, only: %i[create update destroy]
    before_action :authorize_group_management
    before_action :find_group, only: %i[update destroy]

    def index
      return unless stale?(etag: ['groups-v1', @user, session_etag, groups_fingerprint])

      groups = Group.includes(:subject, :users).order(:name).to_a
      leader_ids = groups.flat_map { |group| group.users.map(&:id) }
      render json: {
        groups: groups_json(groups),
        subjects: Subject.order(:sort, :id).map { |subject| { id: subject.id, name: document_subject_label(subject) } },
        users: User.where(active: true).or(User.where(id: leader_ids)).order(:name)
                   .map { |user| { id: user.id, name: user.name, email: user.email, active: user.active } },
        csrfToken: form_authenticity_token
      }
    end

    def create
      attributes = group_attributes
      leaders = leaders_for(attributes)
      return render_error('Choose at least one group leader.') if leaders.blank?

      group = Group.new(attributes.except(:leader_ids).merge(managers: leaders.map { |leader| Manager.new(user: leader) }))
      if group.save
        render json: { notice: "#{group.name} added.", group: groups_json([group]).first }, status: :created
      else
        render_error(group.errors.full_messages.join(', '))
      end
    end

    def update
      attributes = group_attributes
      leaders = leaders_for(attributes)
      return render_error('Choose at least one group leader.') if leaders == []

      saved = Group.transaction do
        @group.users = leaders if leaders
        @group.update(attributes.except(:leader_ids)) || raise(ActiveRecord::Rollback)
      end
      return render_error(@group.errors.full_messages.join(', ')) unless saved

      @group.touch if leaders
      render json: { notice: 'Group updated.', group: groups_json([@group.reload]).first }
    end

    def destroy
      return render_error(DELETE_BLOCKER_MESSAGES['reviews']) unless @group.can_be_deleted?

      @group.destroy!
      head :no_content
    end

    private

    def authorize_group_management
      render json: { error: 'Not allowed to manage groups' }, status: :forbidden unless GroupPolicy.new(@user, Group).index?
    end

    def find_group
      @group = Group.find_by(id: params[:id])
      render json: { error: 'Group not found' }, status: :not_found unless @group
    end

    def render_error(message)
      render json: { error: message }, status: :unprocessable_entity
    end

    def group_attributes
      group = params.require(:group).permit(:name, :subjectId, leaderIds: [])
      { name: group[:name], subject_id: group[:subjectId], leader_ids: group[:leaderIds] }.compact
    end

    def leaders_for(attributes)
      return unless attributes.key?(:leader_ids)

      ids = attributes[:leader_ids].map(&:to_i)
      User.where(id: ids).to_a
    end

    def groups_json(groups)
      in_review = Document.not_status_completed.where(subject_id: groups.map(&:subject_id)).distinct.pluck(:subject_id).to_set
      groups.map do |group|
        {
          id: group.id,
          name: group.name,
          subjectId: group.subject_id,
          leaders: group.users.sort_by(&:name).map { |leader| { id: leader.id, name: leader.name } },
          deleteBlocker: in_review.include?(group.subject_id) ? 'reviews' : nil
        }
      end
    end

    def groups_fingerprint
      FINGERPRINT_MODELS.map { |model| model.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)')) } + [
        Subject.unscoped.pick(Arel.sql('SUM(id * COALESCE(sort, 0))')),
        Manager.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('SUM(user_id)'), Arel.sql('SUM(group_id * user_id)'))
      ]
    end
  end
end
