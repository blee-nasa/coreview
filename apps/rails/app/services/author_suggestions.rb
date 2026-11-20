# frozen_string_literal: true

class AuthorSuggestions
  def initialize(user)
    @user = user
  end

  def etag
    ['author-suggestions-v4', @user.id, visible_document_ids,
     fingerprint(User.all), fingerprint(historical_authors)]
  end

  def call
    users = User.pluck(:id, :name, :affiliation, :phone, :email, :org, :active)
                .map do |id, name, affiliation, phone, email, org, active|
      { source: 'user', id: id, name: name, affiliation: affiliation, phone: phone, email: email, org: org,
        active: active }
    end
    user_emails = users.map { |user| normalize(user[:email]) }.to_set
    history = historical_authors.order(updated_at: :desc, id: :desc)
                                .pluck(:id, :name, :affiliation, :extension, :email)
    suggestions = {}
    seen_names = users.map { |user| user[:name] }.to_set
    history.each do |id, name, affiliation, phone, email|
      next if name.blank?

      normalized_email = normalize(email)
      next if normalized_email.present? && user_emails.include?(normalized_email)

      identity = normalized_email.present? ? [:email, normalized_email] : [:name, normalize(name)]
      next if suggestions.key?(identity) || !seen_names.add?(name)

      suggestions[identity] = { source: 'historical', id: id, name: name, affiliation: affiliation,
                                phone: phone, email: email.to_s, org: nil, active: true }
    end
    (users + suggestions.values).sort_by { |option| [normalize(option[:name]), option[:source], option[:id]] }
  end

  private

  def visible_document_ids
    @visible_document_ids ||= Document.where(id: Author.where(user_id: nil).select(:document_id))
                                      .select(:id, :status, :user_id, :subject_id)
                                      .preload(subject: { group: :users }).order(:id)
                                      .select { |document| DocumentPolicy.new(@user, document).view? }.map(&:id)
  end

  def historical_authors
    Author.where(user_id: nil, document_id: visible_document_ids)
  end

  def fingerprint(scope)
    scope.pick(Arel.sql('COUNT(*)'), Arel.sql('MAX(updated_at)'))
  end

  def normalize(value)
    value.to_s.strip.downcase
  end
end