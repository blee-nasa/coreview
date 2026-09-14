# frozen_string_literal: true

require 'test_helper'

# Tests covering Issue #78: NF1915 download must not depend on tmp/pdfs pre-existing.
class ApprovedDocsControllerTest < ActionDispatch::IntegrationTest
  include Devise::Test::IntegrationHelpers

  test 'GET /approved_docs/:id/dl_strives_form returns a PDF when tmp/pdfs does not exist' do
    FileUtils.rm_rf(Rails.root.join('tmp', 'pdfs'))
    sign_in users(:author)
    document = documents(:final_approved)
    users(:branch_final).add_role :branch_final, document

    get dl_strives_form_approved_doc_path(document)

    assert_response :success
    assert_equal 'application/pdf', response.media_type
  end
end
