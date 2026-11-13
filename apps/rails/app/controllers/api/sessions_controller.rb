# frozen_string_literal: true

module Api
  class SessionsController < ActionController::API
    include ActionController::RequestForgeryProtection

    USER_FIELDS = %i[id name affiliation phone email].freeze
    INVALID_CREDENTIALS = 'Invalid email or password.'

    rescue_from StandardError do |error|
      logger.error("#{error.class}: #{error.message}\n#{error.backtrace&.first(10)&.join("\n")}")
      render_error :internal_server_error, 'Something went wrong.'
    end

    rescue_from ActionDispatch::Http::Parameters::ParseError do
      render_error :bad_request, 'Request body is not valid JSON.'
    end

    def show
      user = request.env['warden']&.user
      render json: user && session_user(user)
    end

    def create
      problem = credentials_problem
      return render_error(:bad_request, problem) if problem

      user = authenticated_user
      return render_error(:unauthorized, INVALID_CREDENTIALS) unless user
      return render_error(:unauthorized, inactive_message(user)) unless user.active_for_authentication?

      user.remember_me = credentials[:rememberMe] == true
      sign_in(:user, user)
      render json: session_user(user)
    end

    def destroy
      sign_out(:user)
      head :no_content
    end

    private

    def session_user(user)
      level = if user.admin
                'administrator'
              elsif user.branch_mgmt?
                'branchManager'
              elsif user.group_leader?
                'groupLeader'
              else
                'user'
              end
      user.as_json(only: USER_FIELDS).merge(level: level, welcomeDismissed: user.welcome_dismissed_at.present?,
                     spaOptOut: user.spa_opt_out,
                     csrfToken: form_authenticity_token)
    end

    def credentials
      @credentials ||= request.request_parameters.slice('email', 'password', 'rememberMe').symbolize_keys
    end

    def authenticated_user
      user = User.find_for_database_authentication(email: credentials[:email])
      user if user&.valid_password?(credentials[:password])
    end

    def credentials_problem
      return 'Request body must be a JSON object.' if request.request_parameters.key?('_json')

      %i[email password].each do |field|
        problem = string_problem(field)
        return problem if problem
      end

      remember = credentials[:rememberMe]
      'rememberMe must be true or false.' unless remember.nil? || [true, false].include?(remember)
    end

    def string_problem(field)
      value = credentials[field]
      return "#{field} is required." if value.nil?

      "#{field} must be a non-empty string." unless value.is_a?(String) && !value.strip.empty?
    end

    def inactive_message(user)
      I18n.t("devise.failure.#{user.inactive_message}", default: INVALID_CREDENTIALS)
    end

    def render_error(status, message)
      render json: { error: message }, status: status
    end
  end
end
