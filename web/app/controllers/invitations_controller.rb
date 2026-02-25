# frozen_string_literal: true

class InvitationsController < Devise::InvitationsController
  before_action :configure_invite_params, only: :create
  before_action :configure_accept_invitation_params, only: :update

  # PUT /resource/invitation
  def update
    respond_to do |format|
      format.js do
        invitation_token = Devise.token_generator.digest(
          resource_class,
          :invitation_token,
          update_resource_params[:invitation_token]
        )

        self.resource = resource_class.where(invitation_token: invitation_token).first
        resource.skip_password = true
        resource.update(update_resource_params.except(:invitation_token))
      end

      format.html do
        super
      end
    end
  end

  protected

  # fields required during CREATE INVITE (admin invites user)
  def configure_invite_params
    devise_parameter_sanitizer.permit(
      :invite,
      keys: %i[name email phone org affiliation]
    )
  end

  # fields required during ACCEPT INVITE (user sets up account)
  def configure_accept_invitation_params
    devise_parameter_sanitizer.permit(
      :accept_invitation,
      keys: %i[name phone org affiliation password password_confirmation invitation_token]
    )
  end
end
