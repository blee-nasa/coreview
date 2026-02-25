# frozen_string_literal: true

# Top-level controller for DDTR_Review website
class ApplicationController < ActionController::Base
  protect_from_forgery with: :exception, prepend: true
  include Pundit::Authorization
  rescue_from Pundit::NotAuthorizedError, with: :pundishing_user
  before_action :configure_permitted_parameters, if: :devise_controller?
  before_action :update_last_seen, if: lambda {
                                         user_signed_in? && (current_user.last_seen.nil? || current_user.last_seen < 5.minutes.ago)
                                       }

  protected

  def pundishing_user
    flash[:error] = 'Access denied.'
    redirect_to root_url
  end

  def added_attrs
    %i[name email affiliation org phone password password_confirmation remember_me]
  end

  def configure_permitted_parameters
    devise_parameter_sanitizer.permit :sign_up, keys: added_attrs
    devise_parameter_sanitizer.permit :account_update, keys: added_attrs
    devise_parameter_sanitizer.permit :invite, keys: added_attrs
    devise_parameter_sanitizer.permit :accept_invitation,
                                      keys: %i[email name affiliation org phone]
  end

  def update_last_seen
    # logger.info "Update last seen at timestamp for user id #{current_user.id}"
    current_user.update_attribute(:last_seen, Time.current)
  end
end
