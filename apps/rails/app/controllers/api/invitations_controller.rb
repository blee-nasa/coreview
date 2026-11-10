# frozen_string_literal: true

module Api
  class InvitationsController < ActionController::API
    include ActionController::RequestForgeryProtection
    include SessionEtag

    protect_from_forgery with: :exception, only: [:create]
    before_action :require_user

    rescue_from ActionController::InvalidAuthenticityToken do
      render json: { error: 'Your session has expired. Reload the page and try again.' }, status: :unprocessable_entity
    end

    def new
      render json: { csrfToken: form_authenticity_token } if stale?(etag: [@user, session_etag])
    end

    def create
      unless @user.has_invitations_left?
        render json: { error: 'You have no invitations remaining.' }, status: :forbidden
        return
      end

      attributes = params.require(:user).permit(:name, :email, :phone, :affiliation, :org)
      invitation = User.invite!(attributes, @user)
      if invitation.errors.empty?
        head :created
      else
        render json: { error: invitation.errors.full_messages.join(', ') }, status: :unprocessable_entity
      end
    end

    private

    def require_user
      @user = request.env['warden']&.user
      render json: { error: 'Not signed in' }, status: :unauthorized unless @user
    end
  end
end