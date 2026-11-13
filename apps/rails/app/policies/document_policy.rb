# frozen_string_literal: true

# Pundit Authorization for methods in DocumentsController
class DocumentPolicy
  # Used by DocumentsController (non-completed docs)
  class Scope
    def initialize(user, scope)
      @user = user
      @scope = scope
    end

    def resolve
      Document.not_status_completed.order('updated_at desc')
    end

    private

    attr_reader :user, :scope
  end

  # Used by ApprovedDocsController (only completed docs)
  class ApprovedScope
    def initialize(user, scope)
      @user = user
      @scope = scope
    end

    def resolve
      scope.status_completed.order(date_final_review_complete: :desc)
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
    true
  end

  def new?
    true
  end

  def create?
    new?
  end

  def edit?
    return false if @model.status_completed? && @model.user_id != @user.id

    @model.user_id == @user.id
  end

  def update?
    edit?
  end

  def show?
    !@model.status_completed? && @model.user_id != @user.id
  end

  def show_approved?
    @model.status_completed? && @user.id == @model.user_id || ManagerOfDoc.new(@model, @user).call
  end

  # Any of the legacy review, edit, or completed-review pages.
  def view?
    show? || edit? || show_approved?
  end

  def destroy?
    if ManagerOfDoc.new(@model, @user).call
      true
    elsif @model.user_id == @user.id
      @model.status_DS_SUBMITTED? || @model.status_completed?
    end
  end

  def redact?
    @user.branch_mgmt? || @model.user_id == @user.id
  end

  def approve?
    return false if @model.status_completed?

    @model.first_review? && @user.has_role?(:branch_first, @model) ||
      @model.editorial_review? && @user.has_role?(:chair_reviewer, @model) ||
      @model.sent_to_branch_final? && @user.has_role?(:branch_final, @model)
  end

  def create_attached_file?
    return false if @model.status_completed? && @model.user_id != @user.id

    @model.user_id == @user.id || approve? ||
      @model.editorial_review? && @user.has_role?(:member_reviewer, @model)
  end
end
