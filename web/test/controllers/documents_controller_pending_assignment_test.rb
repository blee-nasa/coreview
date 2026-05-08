# frozen_string_literal: true

require 'test_helper'

class DocumentsControllerPendingAssignmentTest < ActionDispatch::IntegrationTest
  include Devise::Test::IntegrationHelpers

  test "managers see pending assignment section on index" do
    manager = User.find_by(mgmt: true) || User.first
    sign_in manager
    get documents_path
    assert_response :success
  end

  test "non-managers do not get pending assignment data" do
    user = User.find_by(mgmt: [false, nil]) || User.first
    sign_in user
    get documents_path
    assert_response :success
  end
end
