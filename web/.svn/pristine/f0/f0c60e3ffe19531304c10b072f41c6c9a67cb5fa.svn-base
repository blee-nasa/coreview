# frozen_string_literal: true

# Authorization policy for User class
class UserPolicy
  # Scope for User Index
  class Scope
    def initialize(user, scope)
      @user = user
      @scope = scope
    end

    def resolve
      scope.all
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
    @user.admin  ||  @user.branch_mgmt?
  end

  def show?
    @user.admin  ||  @user.branch_mgmt?
  end

  def edit?
    @user.admin  ||  @user.branch_mgmt?
  end

  def update?
    @user.admin  ||  @user.branch_mgmt?
  end

  def destroy?
    return false if @user == @model

    @user.admin ||  @user.branch_mgmt?
  end
end
