# frozen_string_literal: true

module Api
  class DocumentTypesController < ActionController::API
    def index
      render json: Document.translated_categories.map { |label, value| { value: value, label: label } }
    end
  end
end
