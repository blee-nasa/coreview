# frozen_string_literal: true

module Api
  class ProfilesController < ActionController::API
    include ActionController::RequestForgeryProtection
    include SessionEtag

    USER_FIELDS = %i[id name email phone affiliation org].freeze

    protect_from_forgery with: :exception, only: %i[update destroy]
    before_action :require_user

    rescue_from ActionController::InvalidAuthenticityToken do
      render json: { error: 'Your session has expired. Reload the page and try again.' }, status: :unprocessable_entity
    end

    rescue_from ActiveRecord::RecordNotDestroyed do
      render json: { error: 'Your account could not be cancelled.' }, status: :unprocessable_entity
    end

    def show
      render_profile if stale?(etag: [@user, session_etag])
    end

    def update
      attributes = params.require(:user).permit(:name, :email, :phone, :affiliation, :org,
                                               :password, :password_confirmation, :current_password)
      password_change = attributes.key?(:password) || attributes.key?(:password_confirmation)
      updated = if password_change
                  @user.update_with_password(attributes)
                else
                  @user.update(attributes.slice(:name, :email, :phone, :affiliation, :org))
                end
      if updated
        bypass_sign_in(@user, scope: :user)
        render_profile
      else
        render json: { error: @user.errors.full_messages.join(', ') }, status: :unprocessable_entity
      end
    end

    def destroy
      @user.destroy!
      sign_out(:user)
      head :no_content
    end

    private

    def require_user
      @user = request.env['warden']&.user
      render json: { error: 'Not signed in' }, status: :unauthorized unless @user
    end

    def render_profile
      render json: { user: @user.as_json(only: USER_FIELDS), csrfToken: form_authenticity_token }
    end
  end
end