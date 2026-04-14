# frozen_string_literal: true

require 'test_helper'

class AssignmentsControllerTest < ActionDispatch::IntegrationTest
  include Devise::Test::IntegrationHelpers

  test 'POST /assignments without initial reviewer returns committee review phase' do
    users(:two).add_role :corr_author, documents(:two)
    sign_in users(:branch_final)

    post '/assignments/', params: {
      assignment: {
        doc_id: documents(:two).id,
        chair_id: users(:chair).id,
        branch_final_id: users(:branch_final).id,
      }
    }, as: :json

    assert_response :created
    assert_equal 'committee', response.parsed_body['reviewPhase'],
                 'reviewPhase should be committee when first review is skipped and committee chair is assigned'
  end
end
