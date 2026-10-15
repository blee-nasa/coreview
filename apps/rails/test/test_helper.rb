require 'simplecov'
SimpleCov.start 'rails'

ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
require "rails/test_help"
require "committee"

class ActiveSupport::TestCase
  parallelize(workers: 1)

  fixtures :all

  def with_oidc_login(value)
    original = ENV.fetch('OIDC_LOGIN_ENABLED', nil)
    ENV['OIDC_LOGIN_ENABLED'] = value
    yield
  ensure
    ENV['OIDC_LOGIN_ENABLED'] = original
  end
end

class ActionDispatch::IntegrationTest
  include Committee::Test::Methods

  def committee_options
    @committee_options ||= {
      schema_path: Rails.root.join('../../api/openapi.yaml').to_s,
      prefix: '',
      strict_reference_validation: true
    }
  end

  def request_object
    @request
  end

  def response_data
    [@response.status, @response.headers, @response.body]
  end
end
