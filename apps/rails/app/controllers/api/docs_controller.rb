# frozen_string_literal: true

module Api
  class DocsController < ActionController::Base
    SPEC_PATH = Rails.root.join('../../api/openapi.yaml')

    layout false

    def show; end

    def spec
      send_file SPEC_PATH, type: 'application/yaml', disposition: 'inline'
    end
  end
end
