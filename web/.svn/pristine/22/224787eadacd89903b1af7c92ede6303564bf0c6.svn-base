# frozen_string_literal: true

# Returns true if the user is a manager of the document's subject area
class ManagerOfDoc
  def initialize(document, user)
    @document = document
    @user = user
  end

  def call
    user_is_branch_manager? || user_is_group_leader?
  end

  private

  def user_is_branch_manager?
    @user.branch_mgmt?
  end

  def user_is_group_leader?
    group = @document.subject&.group
    return false if group.nil?

    group.users.include?(@user)
  end
end
