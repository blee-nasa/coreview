# frozen_string_literal: true

require 'test_helper'

class Api::DocsControllerTest < ActionDispatch::IntegrationTest
  test 'GET /api/docs without a session returns 200 with Swagger UI loaded from a pinned CDN build' do
    get '/api/docs'

    assert_response :ok
    assert_includes response.body, 'https://unpkg.com/swagger-ui-dist@5.32.14/swagger-ui-bundle.js'
  end

  test 'GET /api/docs points Swagger UI at /api/openapi.yaml' do
    get '/api/docs'

    assert_includes response.body, 'url: "/api/openapi.yaml"'
  end

  test 'GET /api/openapi.yaml without a session returns the spec file verbatim' do
    get '/api/openapi.yaml'

    assert_response :ok
    assert_equal File.read(Rails.root.join('../../api/openapi.yaml')), response.body
  end
end
