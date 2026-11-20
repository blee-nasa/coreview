# frozen_string_literal: true

module Api
  class UsersController < ActionController::API
    include ApiAuthentication
    include SessionEtag

    EDITABLE_FIELDS = %i[name email phone affiliation org admin mgmt active].freeze
    LIST_FIELDS = %i[id name email phone affiliation org sign_in_count].freeze
    REVIEW_ROLES = %w[branch_first chair_reviewer member_reviewer branch_final].freeze
    FINGERPRINT_MODELS = [User, Document, Manager, Author, Role].freeze
    DELETE_BLOCKER_MESSAGES = {
      'self' => 'You cannot delete your own account here.',
      'documents' => 'This user is the point of contact for documents, so they cannot be deleted.',
      'groups' => 'This user leads one or more groups, so they cannot be deleted.',
      'reviews' => 'This user is assigned to document reviews, so they cannot be deleted.',
      'authorships' => 'This user is an author on documents, so they cannot be deleted.'
    }.freeze

    protect_from_forgery with: :exception, only: %i[update destroy]
    before_action :authorize_user_management
    before_action :find_managed_user, only: %i[update destroy]

    def index
      return unless stale?(etag: ['users-v1', @user, session_etag, users_fingerprint])

      users = User.order(:name).to_a
      blockers = delete_blockers(users.map(&:id))
      render json: { users: users.map { |user| user_json(user, blockers) }, csrfToken: form_authenticity_token }
    end

    def update
      attributes = params.require(:user).permit(*EDITABLE_FIELDS)
      if @managed_user == @user && revokes_own_access?(attributes)
        return render json: { error: 'You cannot remove your own administrator access or deactivate your own account.' },
                      status: :forbidden
      end

      if @managed_user.update(attributes)
        render json: { notice: 'User updated.', user: user_json(@managed_user, delete_blockers([@managed_user.id])) }
      else
        render json: { error: @managed_user.errors.full_messages.join(', ') }, status: :unprocessable_entity
      end
    end

    def destroy
      blocker = delete_blocker(@managed_user, delete_blockers([@managed_user.id]))
      return render json: { error: DELETE_BLOCKER_MESSAGES[blocker] }, status: :unprocessable_entity if blocker

      @managed_user.destroy!
      head :no_content
    end

    private

    def authorize_user_management
      render json: { error: 'Not allowed to manage users' }, status: :forbidden unless UserPolicy.new(@user, User).index?
    end

    def find_managed_user
      @managed_user = User.find_by(id: params[:id])
      render json: { error: 'User not found' }, status: :not_found unless @managed_user
    end

    def revokes_own_access?(attributes)
      %i[admin active].any? do |field|
        attributes.key?(field) && @user[field] && !ActiveModel::Type::Boolean.new.cast(attributes[field])
      end
    end

    def user_json(user, blockers)
      user.as_json(only: LIST_FIELDS).transform_keys { |key| key.camelize(:lower) }.merge(
        admin: !!user.admin,
        mgmt: !!user.mgmt,
        active: user.active,
        lastSeen: user.last_seen&.iso8601,
        deleteBlocker: delete_blocker(user, blockers)
      )
    end

    def delete_blocker(user, blockers)
      return 'self' if user == @user

      blockers.find { |_reason, ids| ids.include?(user.id) }&.first
    end

    def delete_blockers(user_ids)
      {
        'documents' => Document.where(user_id: user_ids).distinct.pluck(:user_id),
        'groups' => Manager.where(user_id: user_ids).distinct.pluck(:user_id),
        'reviews' => User.where(id: user_ids).joins(:roles)
                         .where(roles: { resource_type: 'Document', name: REVIEW_ROLES }).distinct.pluck(:id),
        'authorships' => Author.where(user_id: user_ids).distinct.pluck(:user_id)
      }.transform_values(&:to_set)
    end

    def users_fingerprint
      FINGERPRINT_MODELS.map { |model| model.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)')) } +
        [ActiveRecord::Base.connection.select_rows('SELECT COUNT(*), SUM(user_id), SUM(role_id), SUM(user_id * role_id) FROM users_roles')]
    end
  end
end
