# frozen_string_literal: true

module Users
  class OmniauthCallbacksController < Devise::OmniauthCallbacksController
    def openid_connect
      auth = request.env['omniauth.auth']
      user = User.from_omniauth(auth)

      if user
        session[:oidc_id_token] = auth.credentials&.id_token
        sign_in_and_redirect user, event: :authentication
      else
        redirect_to new_user_session_path, alert: 'No CoReview account matches that card. Contact an administrator.'
      end
    end

    def failure
      redirect_to new_user_session_path, alert: 'Card sign-in failed. Please try again.'
    end
  end
end
