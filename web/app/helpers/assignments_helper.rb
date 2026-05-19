# frozen_string_literal: true

# Helper for Assignment Views
module AssignmentsHelper
  def first_reviewer_label(doc)
    if doc.subject.name?('Space_Radiation')
      'SRG mgmt reviewer'
    elsif doc.subject.name?('Metallic_Materials')
      'Metallic metals mgmt reviewer'
    elsif doc.subject.name?('Composite_Materials')
      'Composites materials mgmt reviewer'
    else
      'Branch first reviewer'
    end
  end

  def first_reviewer_collection(doc)
    author_user_ids = doc.authors.pluck(:user_id).compact
    group = doc.subject&.group
    if group
      collection = group.users.active.to_a.reject { |user| author_user_ids.include?(user.id) }
    else
      collection = User.active.where(mgmt: 1).to_a.reject { |user| author_user_ids.include?(user.id) }
    end
    collection.empty? ? User.active.where(mgmt: 1) : collection
  end

  def my_committee_member(i)
    %i[member1_id member2_id member3_id member4_id member5_id][i]
  end

  def branch_final_bootstrap
    'col-sm-3 col-sm-offset-3'
  end
end
