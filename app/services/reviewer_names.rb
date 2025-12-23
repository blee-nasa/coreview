# frozen_string_literal: true

# Returns hash containing the names of author and users who have been assigned to review a document
# hash keys are 'corr_author', ':'branch_first', 'chair_reviewer', 'member_reviewer,
# hash will not contain key if role is nt defined
class ReviewerNames
  def initialize(document)
    @document = document
  end

  def call
    arry = @document.roles.map { |r| { r.name => r.users.pluck(:name)  } }
    arry.inject(&:merge)
  end
end
