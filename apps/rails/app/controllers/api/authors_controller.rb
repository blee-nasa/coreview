# frozen_string_literal: true

module Api
  class AuthorsController < ActionController::API
    include ApiAuthentication
    include SessionEtag

    EDITABLE_FIELDS = { name: :name, email: :email, phone: :extension, affiliation: :affiliation }.freeze

    protect_from_forgery with: :exception, only: %i[update destroy]
    before_action :authorize_author_management, only: %i[manage update destroy]
    before_action :find_author, only: %i[update destroy]

    def index
      return unless stale?(etag: ['authors-v3', User.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)'))])

      render json: User.order(:name).as_json(only: %i[id name affiliation phone email org active])
    end

    def suggestions
      author_suggestions = AuthorSuggestions.new(@user)
      return unless stale?(etag: author_suggestions.etag)

      render json: author_suggestions.call
    end

    def manage
      return unless stale?(etag: ['managed-authors-v1', @user, session_etag,
                                  Author.unscoped.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)'))])

      authors = Author.order(:name, :document_id, :id).to_a
      sole_ids = sole_author_ids(authors.map(&:document_id))
      render json: { authors: authors.map { |author| author_json(author, sole_ids) },
                     csrfToken: form_authenticity_token }
    end

    def update
      attributes = author_attributes
      return render json: { error: 'Name can\'t be blank' }, status: :unprocessable_entity if attributes[:name] == ''

      if @author.update(attributes)
        render json: { notice: 'Author updated.', author: author_json(@author, sole_author_ids([@author.document_id])) }
      else
        render json: { error: @author.errors.full_messages.join(', ') }, status: :unprocessable_entity
      end
    end

    def destroy
      if sole_author_ids([@author.document_id]).include?(@author.id)
        return render json: { error: 'This is the only author of its document, so it cannot be deleted.' },
                      status: :unprocessable_entity
      end

      @author.destroy!
      head :no_content
    end

    private

    def authorize_author_management
      render json: { error: 'Not allowed to manage authors' }, status: :forbidden unless @user.admin
    end

    def find_author
      @author = Author.find_by(id: params[:id])
      render json: { error: 'Author not found' }, status: :not_found unless @author
    end

    def author_attributes
      params.require(:author).permit(*EDITABLE_FIELDS.keys).to_h
            .to_h { |field, value| [EDITABLE_FIELDS[field.to_sym], value.to_s.strip] }
    end

    def sole_author_ids(document_ids)
      Author.where(document_id: document_ids).group(:document_id).having('COUNT(*) = 1')
            .pluck(Arel.sql('MIN(id)')).to_set
    end

    def author_json(author, sole_ids)
      {
        id: author.id,
        documentId: author.document_id,
        name: author.name.to_s,
        email: author.email,
        phone: author.extension,
        affiliation: author.affiliation,
        deleteBlocker: sole_ids.include?(author.id) ? 'only_author' : nil
      }
    end
  end
end
