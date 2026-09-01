# frozen_string_literal: true

module Api
  class SessionsController < ActionController::API
    def show
      user = request.env['warden']&.user
      render json: user&.as_json(only: %i[id name affiliation phone email])
    end
  end
end
