# frozen_string_literal: true

module ApiAuthentication
  extend ActiveSupport::Concern

  SESSION_EXPIRED = 'Your session has expired. Reload the page and try again.'

  included do
    include ActionController::RequestForgeryProtection

    before_action :require_user

    rescue_from ActionController::InvalidAuthenticityToken do
      render json: { error: SESSION_EXPIRED }, status: :unprocessable_entity
    end
  end

  private

  def require_user
    @user = request.env['warden']&.user
    render json: { error: 'Not signed in' }, status: :unauthorized unless @user
  end
end
