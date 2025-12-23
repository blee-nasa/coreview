# frozen_string_literal: true

# Called after  branch head or group leader assigns reviewers to the document
# Input is a validated assignment
# Return true if new assignments to document; otherwise false
class AssignReviewersToDocument
  def initialize(assignment)
    @assignment = assignment
    @document = assignment.document
  end

  def call
    num_changes = 0
    num_changes += 1 if update_reviewer(:branch_first, @assignment.branch_first_id)
    num_changes += 1 if update_reviewer(:chair_reviewer, @assignment.chair_id)
    num_changes += 1 if update_reviewer(:branch_final, @assignment.branch_final_id)
    num_changes += 1 if update_members
    num_changes.positive?
  end

  private

  def update_reviewer(role1, role2)
    return false if reviewer_unchanged(role1, role2)

    add_role_to_document(role1, role2.to_i)
    true
  end

  def update_members
    members = @assignment.member_ids
    return false if members_unchanged(members)

    unrolify_users(:member_reviewer)
    members.each { |uid| User.find(uid).add_role(:member_reviewer, @document) }
    true
  end

  def members_unchanged(new_members)
    prev = User.with_role(:member_reviewer, @document).pluck(:id)
    prev.sort == new_members.sort
  end

  # returns true if reviewer not changed
  # by the pending assignment; otherwise false
  def reviewer_unchanged(role1, role2)
    prev_reviewer = User.with_role(role1, @document).first
    role2.to_i == prev_reviewer&.id || (role2.blank? && prev_reviewer.blank?)
  end

  def unrolify_users(role)
    users_array = User.with_role(role, @document)
    users_array.each do |u|
      u.remove_role role, @document
    end
  end

  def add_role_to_document(role, user_id)
    unrolify_users(role)
    return if user_id.zero?

    u = User.find(user_id)
    u&.add_role role, @document
  end
end
