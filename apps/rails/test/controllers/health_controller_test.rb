# frozen_string_literal: true

require 'test_helper'

class HealthControllerTest < ActionDispatch::IntegrationTest
  test 'GET /health returns 200 when no migrations are pending' do
    get '/health'
    assert_response :ok
  end

  test 'GET /health returns 503 when migrations are pending' do
    ActiveRecord::MigrationContext.class_eval do
      alias_method :original_needs_migration?, :needs_migration?
      define_method(:needs_migration?) { true }
    end
    get '/health'
    assert_response :service_unavailable
  ensure
    ActiveRecord::MigrationContext.class_eval do
      alias_method :needs_migration?, :original_needs_migration?
      remove_method :original_needs_migration?
    end
  end
end
