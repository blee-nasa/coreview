# frozen_string_literal: true

# Pundit Authorization for methods in AttachedFilesController
class AttachedFilePolicy
  attr_reader :user, :model

  def initialize(user, model)
    @user = user
    @model = model
  end

  def create?
    true
  end

  def new?
    create?
  end

  def show?
    create?
  end

  def tag?
    doc = @model.document
    doc.status_completed? && (doc.user_id == @user.id || @user.branch_mgmt?)
  end

  def destroy?
    doc = @model.document
    doc.status_completed? || doc.user_id == @user.id && doc.status_DS_SUBMITTED?
  end
end
