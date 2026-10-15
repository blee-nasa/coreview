# frozen_string_literal: true

module Users
  class SessionsController < Devise::SessionsController
    # No sign-in form of its own: hand off to the IdP (Keycloak) login page when enabled, else the SPA login.
    def new
      return redirect_to spa_login_path unless oidc_login_enabled?

      @hide_navigation = true
      link = helpers.button_to('click here', user_openid_connect_omniauth_authorize_path,
                               method: :post, class: 'btn btn-link',
                               style: 'display:inline;padding:0;border:0;font:inherit;vertical-align:baseline',
                               form: { id: 'oidc-start', style: 'display:inline;margin:0' })
      script = helpers.javascript_tag("document.getElementById('oidc-start').submit()")
      message = helpers.safe_join(['You are being redirected. Please wait, or ', link, ' to continue.'])
      render html: helpers.tag.div(helpers.safe_join([message, script]), class: 'text-center my-5'), layout: true
    end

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
