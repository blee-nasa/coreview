# frozen_string_literal: true

class HealthController < ActionController::Base
  def show
    if ActiveRecord::Base.connection.migration_context.needs_migration?
      render plain: 'migrations pending', status: :service_unavailable
    else
      render plain: 'ok'
    end
  end
end
