# frozen_string_literal: true

require 'test_helper'

class AssignmentsControllerTest < ActionDispatch::IntegrationTest
  include Devise::Test::IntegrationHelpers
  include AssignmentsHelper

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

  test 'first reviewer fallback excludes authors from management users' do
    document = documents(:new_submission)
    document.subject.group.users.each do |user|
      document.authors.create!(user: user, name: user.name)
    end
    author_manager = users(:branch_final)
    document.authors.create!(user: author_manager, name: author_manager.name)

    assert_not_includes first_reviewer_collection(document), author_manager
  end

  test 'final reviewer options include submitters who are not document authors' do
    document = documents(:new_submission)
    submitter = users(:branch_final)
    document.update!(user: submitter)
    assignment = Assignment.new(doc_id: document.id)

    assert_includes assignment.potential_final_reviewers, submitter
  end
end
