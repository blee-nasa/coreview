# frozen_string_literal: true

require 'test_helper'

class SpaControllerTest < ActionDispatch::IntegrationTest
  test 'GET /_ links the SPA stylesheet built by Vite' do
    get '/_'

    assert_select 'link[rel="stylesheet"][href="/spa/spa.css"]'
  end

  test 'GET /_ does not load Bootstrap' do
    get '/_'

    assert_select 'link[href*="bootstrap"]', count: 0
    assert_select 'script[src*="bootstrap"]', count: 0
  end
end
