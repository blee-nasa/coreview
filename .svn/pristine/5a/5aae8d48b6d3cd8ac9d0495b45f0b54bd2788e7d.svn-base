# frozen_string_literal: true

# Returns name of user assigned to document for given role
class CreateAssignmentFromDocument
  def initialize(document)
    @document = document
  end

  def call
    attr = {}
    attr.store(:doc_id, @document.id)
    @document.roles.each do |r|
      case r.name
      when 'corr_author'
        attr.store(:corr_author_id, @document.user_id)
      when 'branch_first'
        attr.store(:branch_first_id, r.users.first.id)
      when 'chair_reviewer'
        attr.store(:chair_id, r.users.first.id)
      when 'branch_final'
        attr.store(:branch_final_id, r.users.first.id)
      when 'member_reviewer'
        member_assigned_to_doc(r, attr)
      else
        Rails.logger.error 'Error Document:to_assignment'
      end
    end
    Assignment.new(attr)
  end

  private

  def member_assigned_to_doc(my_r, attr)
    my_r.users.each_with_index do |u, i|
      case i
      when 0
        attr.store(:member1_id, u.id)
      when 1
        attr.store(:member2_id, u.id)
      when 2
        attr.store(:member3_id, u.id)
      when 3
        attr.store(:member4_id, u.id)
      when 4
        attr.store(:member5_id, u.id)
      else
        Rails.logger.error 'Error Document:member_assigned_to_doc'
      end
    end
  end
end
