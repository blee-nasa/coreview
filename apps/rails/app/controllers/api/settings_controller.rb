module Api
  class SettingsController < ActionController::API
    include ApiAuthentication

    protect_from_forgery with: :exception, only: [:update]

    rescue_from ActiveRecord::ActiveRecordError do |error|
      logger.error("#{error.class}: #{error.message}")
      render json: { error: 'Your settings could not be saved. Please try again.' }, status: :unprocessable_entity
    end

    OPT_OUT_NOTICE = "You've opted out of CoReview 2.0. You can opt back in at any time from the Edit Account page."

    def update
      value = params[:spaOptOut]
      unless value == true || value == false
        return render json: { error: 'spaOptOut must be true or false.' }, status: :unprocessable_entity
      end

      @user.update!(spa_opt_out: value)
      if value
        request.flash[:notice] = OPT_OUT_NOTICE
      elsif request.flash[:notice] == OPT_OUT_NOTICE
        request.flash.delete(:notice)
      end
      render json: { spaOptOut: @user.spa_opt_out }
    end
  end
end