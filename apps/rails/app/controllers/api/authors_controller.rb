# frozen_string_literal: true

module Api
  class AuthorsController < ActionController::API
    def index
      user = request.env['warden']&.user
      return render json: { error: 'Not signed in' }, status: :unauthorized unless user
      return unless stale?(etag: User.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)')))

      render json: User.order(:name).as_json(only: %i[id name affiliation phone email])
    end
  end
end
