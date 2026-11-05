# frozen_string_literal: true

module Api
  class DocumentsController < ActionController::API
    rescue_from ArgumentError do |error|
      render json: { error: error.message }, status: :unprocessable_entity
    end

    def index
      user = request.env['warden']&.user
      return render json: { error: 'Not signed in' }, status: :unauthorized unless user

      documents = Document.includes(:authors).order(created_at: :desc, id: :desc)
      render json: documents.as_json(only: %i[id title], include: { authors: { only: %i[id name] } })
    end

    def create
      user = request.env['warden']&.user
      return render json: { error: 'Not signed in' }, status: :unauthorized unless user

      authors = parsed_authors
      if authors.any? { |author| author['name'].blank? }
        return render json: { error: 'Every author needs a name' }, status: :unprocessable_entity
      end

      document = Document.new(document_params)
      document.authors_attributes = authors
      document.attached_files_attributes = [{ my_content: params[:file] }]

      if SubmitDocument.new(document, user).call
        render json: { id: document.id }, status: :created
      else
        render json: { error: document.errors.full_messages.join(', ') }, status: :unprocessable_entity
      end
    end

    private

    def parsed_authors
      JSON.parse(params[:authors].presence || '[]')
        .map { |author| author.slice('name', 'affiliation', 'extension', 'email', 'user_id') }
    rescue JSON::ParserError
      []
    end

    def document_params
      params.permit(
        :title, :wbs, :subject_id, :conference_name, :conference_location,
        :date_conference, :presenter, :availability, :date_due,
        :other, :notes, :other_doc_type, :category
      )
    end
  end
end
