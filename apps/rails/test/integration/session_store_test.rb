# frozen_string_literal: true

require 'test_helper'

class SessionStoreTest < ActionDispatch::IntegrationTest
  include Devise::Test::IntegrationHelpers

  test 'session cookie name is derived from the relative url root' do
    with_relative_url_root('/ddtr_review') do
      assert_equal '_coreview_ddtr_review_session', Rails.application.config.session_options[:key]
    end
  end

  test 'signing in sets the new session cookie and not the legacy one' do
    sign_in users(:one)
    get root_path
    assert cookies['_coreview_session'].present?
    assert_nil cookies['_rails-devise-pundit_session']
  end

  private

  def with_relative_url_root(root)
    original = Rails.application.config.relative_url_root
    apply_relative_url_root(root)
    yield
  ensure
    apply_relative_url_root(original)
  end

  def apply_relative_url_root(root)
    Rails.application.config.relative_url_root = root
    load Rails.root.join('config/initializers/session_store.rb')
  end
end
