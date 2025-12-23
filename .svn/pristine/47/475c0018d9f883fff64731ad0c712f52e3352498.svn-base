require_relative 'boot'

require 'rails/all'

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

module DDTR_Review
  class Application < Rails::Application
    # The `legacy_connection_handling` setter was deprecated in 7.0 and removed in 7.1,
    # but is still defined in your configuration. Please remove this call as it no longer
    # has any effect."
    config.active_record.legacy_connection_handling = false

    config.time_zone = 'Eastern Time (US & Canada)'

    config.generators do |g|
      g.test_framework :rspec,
                       fixtures: true,
                       view_specs: false,
                       helper_specs: false,
                       routing_specs: false,
                       controller_specs: false,
                       request_specs: false
      g.fixture_replacement :factory_girl, dir: 'spec/factories'
    end

    # Settings in config/environments/* take precedence over those specified here.
    # Application configuration should go into files in config/initializers
    # -- all .rb files in that directory are automatically loaded.
  end
end
