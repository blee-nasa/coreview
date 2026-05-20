# frozen_string_literal: true

require 'test_helper'

# Tests covering Issue #62: suppress spurious "You need to sign in" flash on root path.
class RootAccessControllerTest < ActionDispatch::IntegrationTest
  test 'GET / as unauthenticated user does not show alert flash' do
    get root_path
    follow_redirect!

    assert_nil flash[:alert]
  end

  test 'GET /documents as unauthenticated user still shows alert flash' do
    get documents_path
    follow_redirect!

    assert_not_nil flash[:alert]
  end
end
