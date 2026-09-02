# frozen_string_literal: true

module Api
  class SubjectsController < ActionController::API
    def index
      render json: Subject.order(:sort).map { |subject| { id: subject.id, name: subject.name.humanize } }
    end
  end
end
