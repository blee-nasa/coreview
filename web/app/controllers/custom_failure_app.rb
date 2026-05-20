# frozen_string_literal: true

# Overrides Devise's default failure behavior to suppress the "You need to
# sign in" flash when the user navigates directly to the root path, since no
# protected resource was denied — root is simply the default landing page.
class CustomFailureApp < Devise::FailureApp
  def self.call(env)
    @respond = nil # Reset memoized action to ensure our overridden respond is dispatched
    super
  end

  def respond
    super
    flash.delete(:alert) if ["/", ""].include?(attempted_path) || ["/", ""].include?(request.path)
  end
end
