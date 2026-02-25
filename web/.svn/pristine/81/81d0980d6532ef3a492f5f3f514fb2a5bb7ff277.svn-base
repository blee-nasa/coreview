# frozen_string_literal: true

# Returns name or email of user assigned to document for given role
# attr should be set to :name or :email
class ReviewerAttrFinder
  def initialize(document, role, attr)
    @document = document
    @role = role
    @attr = attr
  end

  def call
    names = User.with_role(@role, @document).pluck(@attr)
    names.length > 1 ? names : names.first
  end
end
