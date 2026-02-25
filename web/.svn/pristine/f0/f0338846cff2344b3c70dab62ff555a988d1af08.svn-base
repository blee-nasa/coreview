# frozen_string_literal: true

# Authorization policy for User class
class GroupPolicy
  # Scope for User Index
  class Scope
    def initialize(user, scope)
      @user = user
      @scope = scope
    end

    def resolve
      scope.order("name ASC")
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
    @user.admin
  end

  def new?
    @user.admin
  end

  def create?
    @user.admin
  end

  def show?
    @user.admin
  end

  def edit?
    @user.admin
  end

  def update?
    @user.admin
  end

  def destroy?
    @user.admin
  end
end
