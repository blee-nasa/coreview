# frozen_string_literal: true

module Api
  class AuthorsController < ActionController::API
    def index
      render json: User.all.as_json(only: %i[id name affiliation phone email])
    end
  end
end
