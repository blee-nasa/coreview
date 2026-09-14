# frozen_string_literal: true

require 'test_helper'

class Api::MetadataControllerTest < ActionDispatch::IntegrationTest
  ENV_KEYS = %w[BRANCH_NAME BRANCH_NAME_SHORT RESPONSIBLE_OFFICIAL_NAME].freeze

  def with_env(values)
    previous = ENV_KEYS.to_h { |key| [key, ENV.fetch(key, nil)] }
    ENV_KEYS.each { |key| ENV[key] = values[key] }
    yield
  ensure
    previous.each { |key, value| ENV[key] = value }
  end

  test 'GET /api/metadata without a session returns 200 with branchName, branchNameShort, responsibleOfficial' do
    get '/api/metadata'

    assert_response :ok
    assert_response_schema_confirm(200)
  end

  test 'fields reflect BRANCH_NAME, BRANCH_NAME_SHORT, and RESPONSIBLE_OFFICIAL_NAME when set' do
    with_env('BRANCH_NAME' => 'Aeronautics', 'BRANCH_NAME_SHORT' => 'AERO', 'RESPONSIBLE_OFFICIAL_NAME' => 'Ada Lovelace') do
      get '/api/metadata'
    end

    assert_equal(
      { 'branchName' => 'Aeronautics', 'branchNameShort' => 'AERO', 'responsibleOfficial' => 'Ada Lovelace' },
      response.parsed_body
    )
  end

  test 'fields fall back to "No Branch Name Provided", "NO_BRANCH", and "Not provided" when unset' do
    with_env({}) do
      get '/api/metadata'
    end

    assert_equal(
      { 'branchName' => 'No Branch Name Provided', 'branchNameShort' => 'NO_BRANCH', 'responsibleOfficial' => 'Not provided' },
      response.parsed_body
    )
  end
end
