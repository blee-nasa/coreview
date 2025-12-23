# frozen_string_literal: true

# Invitations to set up new user accounts
class InvitationsController < Devise::InvitationsController
  before_action :update_sanitized_params, only: :update

  # PUT /resource/invitation
  def update
    respond_to do |format|
      format.js do
        invitation_token = Devise.token_generator.digest(resource_class,
                                                         :invitation_token,
                                                         update_resource_params[:invitation_token])
        self.resource = resource_class.where(invitation_token: invitation_token).first
        resource.skip_password = true
        resource.update update_resource_params.except(:invitation_token)
      end
      format.html do
        super
      end
    end
  end

  protected

  def param_keys
    %i[name password affiliation org phone password_confirmation invitation_token]
  end

  def update_sanitized_params
    devise_parameter_sanitizer.permit(:accept_invitation, keys: param_keys)
  end
end
