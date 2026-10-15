# frozen_string_literal: true

require 'test_helper'

class OmniauthCallbacksTest < ActionDispatch::IntegrationTest
  include Devise::Test::IntegrationHelpers

  setup do
    OmniAuth.config.test_mode = true
    @user = users(:author)
  end

  teardown do
    OmniAuth.config.mock_auth[:openid_connect] = nil
    OmniAuth.config.test_mode = false
  end

  def mock_card(email)
    OmniAuth.config.mock_auth[:openid_connect] =
      OmniAuth::AuthHash.new(provider: 'openid_connect', uid: 'card-123', info: { email: email },
                             credentials: { id_token: 'card-id-token' })
  end

  test 'signing out after a card login also ends the IdP session' do
    mock_card(@user.email)
    get '/auth'
    delete destroy_user_session_path

    location = URI.parse(response.location)
    query = Rack::Utils.parse_query(location.query)
    assert_equal ENV.fetch('OIDC_END_SESSION_ENDPOINT'), "#{location.scheme}://#{location.host}:#{location.port}#{location.path}"
    assert_equal 'card-id-token', query['id_token_hint']
    assert_equal new_user_session_url, query['post_logout_redirect_uri']
  end

  test 'signing out after a password login stays in the app' do
    sign_in @user
    delete destroy_user_session_path

    assert_redirected_to root_path
  end

  test 'a card login for a known email signs the user in' do
    mock_card(@user.email)
    get '/auth'

    assert_redirected_to root_path
    get '/api/session'
    assert_equal @user.id, response.parsed_body['id']
  end

  test 'a card login matches the email case-insensitively' do
    mock_card("  #{@user.email.upcase} ")
    get '/auth'

    assert_redirected_to root_path
  end

  test 'a card login for an unknown email is rejected' do
    mock_card('stranger@test.dev')
    get '/auth'

    assert_redirected_to "#{root_path}_"
    assert_match(/No CoReview account/, flash[:alert])
    get '/api/session'
    assert_nil response.parsed_body
  end

  test 'a failed card login redirects to the SPA sign in' do
    OmniAuth.config.mock_auth[:openid_connect] = :invalid_credentials
    get '/auth'

    assert_redirected_to "#{root_path}_"
    assert_match(/Card sign-in failed/, flash[:alert])
  end

  test 'the sign-in path hands off to the IdP login when OIDC login is enabled' do
    with_oidc_login('true') do
      get new_user_session_path
    end

    assert_select "form#oidc-start[action='#{user_openid_connect_omniauth_authorize_path}']"
    assert_select 'script', /oidc-start/
  end

  test 'the sign-in path goes to the SPA login when OIDC login is not set' do
    with_oidc_login(nil) do
      get new_user_session_path
    end

    assert_redirected_to "#{root_path}_"
  end
end
