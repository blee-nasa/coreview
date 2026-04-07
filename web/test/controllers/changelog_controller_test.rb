# frozen_string_literal: true

require 'test_helper'

class ChangelogControllerTest < ActionDispatch::IntegrationTest
  test 'GET /changelog renders ChangelogView component' do
    get '/changelog'
    assert_select '[data-react-class="ChangelogView"]'
  end
end
