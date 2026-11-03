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
    document = documents(:completed_by_author)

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

  # Tests covering Issue #2: version tagging
  test 'PATCH tag updates version_tag for corresponding author' do
    sign_in users(:author)
    document = documents(:completed_by_author)
    revision = attached_files(:completed_by_author_file)

    patch tag_document_attached_file_path(document, revision), params: { version_tag: 'strives_approved' }

    assert_redirected_to document_attached_files_path(document)
    assert_equal 'strives_approved', revision.reload.version_tag
  end

  test 'PATCH tag clears version_tag when blank value sent' do
    sign_in users(:author)
    document = documents(:completed_by_author)
    revision = attached_files(:completed_by_author_file)

    patch tag_document_attached_file_path(document, revision), params: { version_tag: '' }

    assert_redirected_to document_attached_files_path(document)
    assert_nil revision.reload.version_tag
  end

  test 'PATCH tag is rejected for a non-owner' do
    sign_in users(:member2)
    document = documents(:completed_by_author)
    revision = attached_files(:completed_by_author_file)

    patch tag_document_attached_file_path(document, revision), params: { version_tag: 'strives_approved' }

    assert_redirected_to root_url
    assert_equal 'branch_approved', revision.reload.version_tag
  end

  test 'PATCH tag is allowed for branch management' do
    sign_in users(:branch_final) # mgmt: 1
    document = documents(:completed_by_author)
    revision = attached_files(:completed_by_author_file)

    patch tag_document_attached_file_path(document, revision), params: { version_tag: 'submitted_to_journal' }

    assert_redirected_to document_attached_files_path(document)
    assert_equal 'submitted_to_journal', revision.reload.version_tag
  end

  test 'PATCH tag is rejected before final review is complete' do
    sign_in users(:author)
    document = documents(:new_submission)
    revision = attached_files(:original_submission)

    patch tag_document_attached_file_path(document, revision), params: { version_tag: 'strives_approved' }

    assert_redirected_to root_url
    assert_nil revision.reload.version_tag
  end

  test 'GET index shows read-only version tag badge for unauthorized users' do
    sign_in users(:member2)
    document = documents(:completed_by_author)

    get document_attached_files_path(document)

    assert_response :success
    assert_select 'table.revisions-table', count: 1
    assert_select '.version-tag-pill.version-tag-pill--branch_approved', text: 'Branch Approved'
    assert_select 'details.version-tag-picker', count: 0
    assert_select 'select[name="version_tag"]', count: 0
    assert_select 'input[type="submit"][value="Set"]', count: 0
  end

  test 'GET index shows interactive version tag picker for authorized users' do
    sign_in users(:author)
    document = documents(:completed_by_author)

    get document_attached_files_path(document)

    assert_response :success
    assert_select 'table.revisions-table', count: 1
    assert_select 'details.version-tag-picker', minimum: 1
    assert_select 'details.version-tag-picker summary .version-tag-pill.version-tag-pill--branch_approved', text: 'Branch Approved'
    assert_select 'details.version-tag-picker button.version-tag-option[name="version_tag"]', minimum: 5
    assert_select 'select[name="version_tag"]', count: 0
    assert_select 'input[type="submit"][value="Set"]', count: 0
  end

  test 'GET index hides version tag picker before final review is complete' do
    sign_in users(:author)
    document = documents(:new_submission)

    get document_attached_files_path(document)

    assert_response :success
    assert_select 'table.revisions-table', count: 1
    assert_select 'details.version-tag-picker', count: 0
    assert_select 'button.version-tag-option', count: 0
    assert_select 'input[type="submit"][value="Set"]', count: 0
  end
end
