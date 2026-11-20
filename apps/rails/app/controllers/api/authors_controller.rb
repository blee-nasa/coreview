# frozen_string_literal: true

module Api
  class AuthorsController < ActionController::API
    include ApiAuthentication

    def index
      return unless stale?(etag: ['authors-v3', User.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)'))])

      render json: User.order(:name).as_json(only: %i[id name affiliation phone email org active])
    end

    def suggestions
      author_suggestions = AuthorSuggestions.new(@user)
      return unless stale?(etag: author_suggestions.etag)

      render json: author_suggestions.call
    end
  end
end
