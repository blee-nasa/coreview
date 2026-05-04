# frozen_string_literal: true

require 'test_helper'

# Tests covering Issue #2: new document versions can be uploaded after final branch approval.
class AttachedFilesControllerTest < ActionDispatch::IntegrationTest
  include Devise::Test::IntegrationHelpers

  test 'GET /documents/:doc_id/attached_files/new returns 200 for corresponding author after final approval' do
    sign_in users(:author)
    document = documents(:final_approved)

    get new_document_attached_file_path(document)

    assert_response :success
  end

  test 'POST /documents/:doc_id/attached_files creates a new version for corresponding author after final approval' do
    sign_in users(:author)
    document = documents(:final_approved)

    assert_difference('AttachedFile.count', 1) do
      post document_attached_files_path(document), params: {
        attached_file: {
          label: 'Revised Version',
          my_content: fixture_file_upload('sample.pdf', 'application/pdf')
        }
      }
    end

    assert_redirected_to edit_document_path(document)
    assert document.attached_files.reload.count > 1, 'Expected a new attached file to be created'
  end

  test 'POST /documents/:doc_id/attached_files redirects non-owners after final approval' do
    sign_in users(:member2) # Not the corresponding author
    document = documents(:final_approved)

    assert_no_difference('AttachedFile.count') do
      post document_attached_files_path(document), params: {
        attached_file: {
          label: 'Unauthorized Version',
          my_content: fixture_file_upload('sample.pdf', 'application/pdf')
        }
      }
    end

    assert_response :redirect
  end
end
