# frozen_string_literal: true

require 'test_helper'

# Tests covering Issue #2: metadata can be edited after final branch approval.
class DocumentsControllerTest < ActionDispatch::IntegrationTest
  include Devise::Test::IntegrationHelpers

  test 'GET /documents/:id/edit returns 200 for corresponding author after final approval' do
    sign_in users(:author)
    document = documents(:final_approved)

    get edit_document_path(document)

    assert_response :success
  end

  test 'PATCH /documents/:id updates metadata for corresponding author after final approval' do
    sign_in users(:author)
    document = documents(:final_approved)

    patch document_path(document), params: { document: { title: 'Updated Title' } }

    assert_redirected_to documents_path
    document.reload
    assert_equal 'Updated Title', document.title
  end

  test 'GET /documents/:id/edit redirects non-owners after final approval' do
    sign_in users(:member2) # Not the corresponding author
    document = documents(:final_approved)

    get edit_document_path(document)

    assert_response :redirect
  end

  # --- completed status ---

  test 'GET /documents/:id/edit returns 200 for corresponding author after completed' do
    sign_in users(:author)
    document = documents(:completed_by_author)

    get edit_document_path(document)

    assert_response :success
  end

  test 'PATCH /documents/:id updates metadata for corresponding author after completed' do
    sign_in users(:author)
    document = documents(:completed_by_author)

    patch document_path(document), params: { document: { title: 'Updated After Completion' } }

    assert_redirected_to documents_path
    assert_equal 'Updated After Completion', document.reload.title
  end

  test 'GET /documents/:id/edit redirects non-owners after completed' do
    sign_in users(:member2)
    document = documents(:completed_by_author)

    get edit_document_path(document)

    assert_response :redirect
  end

  # --- Issue #1: pre-populated author on new document form ---

  test 'GET /documents/new pre-populates first author with current user data' do
    user = users(:author)
    sign_in user

    get new_document_path

    assert_response :success
    assert_select 'input[name="document[authors_attributes][0][name]"][value=?]', user.name
    assert_select 'input[name="document[authors_attributes][0][email]"][value=?]', user.email
  end

  test 'GET /documents displays translated category labels' do
    sign_in users(:author)
    document = documents(:new_submission)
    document.update!(category: :Video)

    get documents_path

    assert_response :success
    assert_select 'td', text: 'Oral/Visual Presentation'
  end
end
