# frozen_string_literal: true

require 'test_helper'
require 'minitest/mock'

class Api::SessionsControllerTest < ActionDispatch::IntegrationTest
  PASSWORD = 'correct horse battery staple'

  setup do
    @user = users(:author)
    @user.update!(password: PASSWORD)
  end

  def post_session(body)
    post '/api/session', params: body, as: :json
  end

  def post_raw(body)
    post '/api/session', params: body, headers: { 'CONTENT_TYPE' => 'application/json' }
  end

  def set_cookie_lines
    Array(response.headers['Set-Cookie']).flat_map { |value| value.split("\n") }
  end

  def session_cookie
    cookie_name = Rails.application.config.session_options[:key]
    set_cookie_lines.find { |line| line.start_with?("#{cookie_name}=") }
  end

  def remember_cookie
    set_cookie_lines.find { |line| line.start_with?('remember_user_token=') }
  end

  test 'POST /api/session with valid credentials returns 200 with the user and sets the Devise session cookie' do
    post_session(email: @user.email, password: PASSWORD, rememberMe: false)

    assert_response :ok
    assert_response_schema_confirm(200)
    assert_equal @user.id, response.parsed_body['id']
    assert_equal @user.email, response.parsed_body['email']
    assert session_cookie, 'expected the Devise session cookie to be set'
  end

  test 'POST /api/session authenticates subsequent api/ calls' do
    post_session(email: @user.email, password: PASSWORD)
    get '/api/session'

    assert_response :ok
    assert_equal @user.id, response.parsed_body['id']
  end

  test 'DELETE /api/session clears the session and remembered login' do
    post_session(email: @user.email, password: PASSWORD, rememberMe: true)

    delete '/api/session'

    assert_response :no_content
    assert_response_schema_confirm(204)
    assert_nil @user.reload.remember_created_at

    get '/api/session'

    assert_response :ok
    assert_nil response.parsed_body
  end

  test 'DELETE /api/session succeeds when already signed out' do
    delete '/api/session'

    assert_response :no_content
    assert_response_schema_confirm(204)
  end

  test 'POST /api/session accepts an uppercase email with surrounding whitespace' do
    post_session(email: "  #{@user.email.upcase}  ", password: PASSWORD)

    assert_response :ok
  end

  test 'rememberMe: true sets a persistent remember cookie' do
    post_session(email: @user.email, password: PASSWORD, rememberMe: true)

    assert_response :ok
    assert remember_cookie, 'expected remember_user_token to be set'
    assert_match(/expires=/i, remember_cookie)
    assert_not_nil @user.reload.remember_created_at
  end

  test 'rememberMe: false sets no remember cookie' do
    post_session(email: @user.email, password: PASSWORD, rememberMe: false)

    assert_response :ok
    assert_nil remember_cookie
    assert_nil @user.reload.remember_created_at
  end

  test 'rememberMe omitted sets no remember cookie' do
    post_session(email: @user.email, password: PASSWORD)

    assert_response :ok
    assert_nil remember_cookie
  end

  test 'wrong password returns 401 with "Invalid email or password."' do
    post_session(email: @user.email, password: 'nope')

    assert_response :unauthorized
    assert_response_schema_confirm(401)
    assert_equal({ 'error' => 'Invalid email or password.' }, response.parsed_body)
    assert_nil session_cookie
  end

  test 'unknown email returns 401 with "Invalid email or password."' do
    post_session(email: 'nobody@example.com', password: PASSWORD)

    assert_response :unauthorized
    assert_equal({ 'error' => 'Invalid email or password.' }, response.parsed_body)
  end

  test 'missing email returns 400 naming the field' do
    post_session(password: PASSWORD)

    assert_response :bad_request
    assert_response_schema_confirm(400)
    assert_equal({ 'error' => 'email is required.' }, response.parsed_body)
  end

  test 'missing password returns 400 naming the field' do
    post_session(email: @user.email)

    assert_response :bad_request
    assert_equal({ 'error' => 'password is required.' }, response.parsed_body)
  end

  test 'blank password returns 400' do
    post_session(email: @user.email, password: '   ')

    assert_response :bad_request
    assert_equal({ 'error' => 'password must be a non-empty string.' }, response.parsed_body)
  end

  test 'non-string email returns 400' do
    post_session(email: 42, password: PASSWORD)

    assert_response :bad_request
    assert_equal({ 'error' => 'email must be a non-empty string.' }, response.parsed_body)
  end

  test 'non-boolean rememberMe returns 400' do
    post_session(email: @user.email, password: PASSWORD, rememberMe: 'yes')

    assert_response :bad_request
    assert_equal({ 'error' => 'rememberMe must be true or false.' }, response.parsed_body)
  end

  test 'empty body returns 400 as JSON' do
    post_raw('')

    assert_response :bad_request
    assert_response_schema_confirm(400)
    assert_equal({ 'error' => 'email is required.' }, response.parsed_body)
  end

  test 'malformed JSON returns 400 as JSON, not an HTML page' do
    post_raw('{"email": ')

    assert_response :bad_request
    assert_response_schema_confirm(400)
    assert_equal({ 'error' => 'Request body is not valid JSON.' }, response.parsed_body)
  end

  test 'a JSON array body returns 400' do
    post_raw('[1, 2]')

    assert_response :bad_request
    assert_equal({ 'error' => 'Request body must be a JSON object.' }, response.parsed_body)
  end

  test 'an unexpected failure returns 500 with an error string, never HTML' do
    User.stub(:find_for_database_authentication, ->(*) { raise 'boom' }) do
      post_session(email: @user.email, password: PASSWORD)
    end

    assert_response :internal_server_error
    assert_equal 'application/json', response.media_type
    assert_equal({ 'error' => 'Something went wrong.' }, response.parsed_body)
  end
end
