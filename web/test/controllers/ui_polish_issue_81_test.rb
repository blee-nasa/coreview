# frozen_string_literal: true

require 'test_helper'

# Tests covering Issue #81: small UI polish and typo fixes.
class UiPolishIssue81Test < ActionDispatch::IntegrationTest
  include Devise::Test::IntegrationHelpers

  test 'GET /documents shows corrected participate text' do
    sign_in users(:author)

    get documents_path

    assert_response :success
    assert_select 'div', /Click on title to participate in a document's review\./
    assert_select 'div', text: /paticipate/, count: 0
  end

  test 'GET /users/sign_in renders sign-in action spacing wrapper' do
    get new_user_session_path

    assert_response :success
    assert_select '.auth-signin-actions', count: 1
    assert_select '.auth-signin-actions .button.right', count: 1
    assert_select '.auth-signin-actions .checkbox', count: 1
  end

  test 'GET /users/sign_in includes flash container spacing class when alert is present' do
    get documents_path
    follow_redirect!

    assert_response :success
    assert_select '.flash-messages-container', count: 1
    assert_select '#flash_alert', minimum: 1
  end

  test 'GET /documents/:id/attached_files/new includes new revision page spacing class' do
    sign_in users(:author)
    document = documents(:final_approved)

    get new_document_attached_file_path(document)

    assert_response :success
    assert_select '.new-revision-page', count: 1
  end
end
