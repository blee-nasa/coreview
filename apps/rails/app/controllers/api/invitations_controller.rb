# frozen_string_literal: true

module Api
  class InvitationsController < ActionController::API
    include ApiAuthentication
    include SessionEtag

    protect_from_forgery with: :exception, only: [:create]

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
  end
end