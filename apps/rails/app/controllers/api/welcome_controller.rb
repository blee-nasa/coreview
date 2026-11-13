module Api
  class WelcomeController < ActionController::API
    include ApiAuthentication

    protect_from_forgery with: :exception, only: [:update]

    rescue_from ActiveRecord::ActiveRecordError do |error|
      logger.error("#{error.class}: #{error.message}")
      render json: { error: 'Your welcome dismissal could not be saved. Please try again.' }, status: :unprocessable_entity
    end

    def update
      @user.dismiss_welcome!
      if @user.welcome_dismissed_at.present?
        render json: { welcomeDismissed: true }
      else
        render json: { error: 'Your welcome dismissal could not be saved. Please try again.' }, status: :unprocessable_entity
      end
    end
  end
end