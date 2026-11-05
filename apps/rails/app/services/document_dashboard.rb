# frozen_string_literal: true

class DocumentDashboard
  def initialize(user, documents = nil)
    @user = user
    @documents = documents || DocumentPolicy::Scope.new(user, Document).resolve
  end

  def call
    assigned = @documents.select { |document| reviewer_of_document?(document) }
    can_manage = @user.branch_mgmt? || @user.group_leader?

    {
      assigned: assigned,
      submitted: @documents.submitted_by_user(@user),
      managed: FetchManagedDocuments.new(@documents, @user).call - assigned,
      pending_assignment: can_manage ? AssignmentPolicy::Scope.new(@user, Document).resolve.select(&:status_DS_SUBMITTED?) : [],
      can_manage: can_manage,
      group_leader: @user.group_leader?
    }
  end

  private

  def reviewer_of_document?(document)
    {
      branch_final: document.sent_to_branch_final?,
      branch_first: document.first_review?,
      chair_reviewer: document.editorial_review?,
      member_reviewer: document.editorial_review?
    }.any? { |role, active| active && @user.has_role?(role, document) }
  end
end