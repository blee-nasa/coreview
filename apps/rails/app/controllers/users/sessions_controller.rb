# frozen_string_literal: true

module Users
  class SessionsController < Devise::SessionsController
    def destroy
      @id_token = session[:oidc_id_token]
      super
    end

    protected

    # Card logins also end the IdP session, or the next card login skips its login screen.
    def respond_to_on_destroy
      return super unless @id_token && ENV['OIDC_END_SESSION_ENDPOINT'].present?

      redirect_to idp_logout_url, allow_other_host: true, status: Devise.responder.redirect_status
    end

    private

    def idp_logout_url
      query = { id_token_hint: @id_token, post_logout_redirect_uri: new_user_session_url }.to_query
      "#{ENV['OIDC_END_SESSION_ENDPOINT']}?#{query}"
    end
  end
end
