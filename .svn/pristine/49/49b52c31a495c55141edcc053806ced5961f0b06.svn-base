# frozen_string_literal: true

# app/helpers/users_helper.rb
module UsersHelper
  def management_level(user)
    if user.branch_mgmt?
      'Branch'
    elsif user.srg_mgmt?
      'Radiation group lead'
    elsif user.metals_mgmt?
      'Metallic materials group lead'
    elsif user.composites_mgmt?
      'Composite  materials group lead'
    else
      'Non-management'
    end
  end

  def get_inviter(id)
    i_name = nil
    user = User.find(id)
    i_name = user.name if user
    if i_name.blank?
      'unknown'
    else
      "#{i_name} (user id = #{id})"
    end
  end
end
