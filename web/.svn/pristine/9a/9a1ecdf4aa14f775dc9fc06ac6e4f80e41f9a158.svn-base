# frozen_string_literal: true

# Pundit Authorization for methods in ApprovedDocsController
class ApprovedDocPolicy
  # Scope for index method in ApprovedDocsController
  class Scope
    def initialize(user, scope)
      @user = user
      @scope = scope
    end

    def resolve
      Document.status_completed.order("date_final_review_complete DESC")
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

  def show?
    @user.id == @model.user_id ||  ManagerOfDoc.new(@model, @user).call
  end

  def update?
    @model.status_completed?
  end

  def destroy?
    @user.id == @model.user_id || @user.branch_admin_mgmt? || ManagerOfDoc.new(@model, @user).call
  end
end
