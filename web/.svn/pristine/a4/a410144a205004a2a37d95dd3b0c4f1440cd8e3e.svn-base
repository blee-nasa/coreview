# frozen_string_literal: true

# Pundit Authorization for methods in AssignmentsController
class AssignmentPolicy
  # Scope for index method in AssignmentsController
  class Scope
    def initialize(user, scope)
      @user = user
      @scope = scope
    end

    def resolve
      query = Document.not_status_completed.order(created_at: :desc)
      if user.branch_mgmt?
        query
      elsif user.group_leader?
        subject_ids = @user.groups.select(:subject_id).distinct.pluck(:subject_id)
        query.where(subject_id: subject_ids)
      end
    end

    private

    attr_reader :user, :scope
  end

  attr_reader :user, :model

  def initialize(user, model)
    @user = user
    @model = model
  end

  def index?
    @user.branch_mgmt? || @user.group_leader?
  end

  def show?
    index?
  end

  def edit?
    index?
  end

  def create?
    index?
  end
end
