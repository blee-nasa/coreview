# frozen_string_literal: true

# Builds the SPA assign-reviewers page's document payload, including everything its selector searches.
class AssignableDocument
  include DocumentsHelper

  PRELOADS = [:events, :user, :subject, { authors: :user, roles: :users }].freeze

  def initialize(document)
    @document = document
  end

  def call
    {
      id: @document.id,
      title: @document.title,
      category: @document.category,
      otherDocType: @document.other_doc_type.presence,
      subject: @document.subject && document_subject_label(@document.subject),
      otherSubject: @document.other.presence,
      stage: DocumentStatus.new(@document, true).call,
      submittedOn: @document.created_at.to_date.iso8601,
      dueDate: @document.date_due&.iso8601,
      wbs: @document.wbs.presence,
      availability: @document.availability.presence,
      conferenceName: @document.conference_name.presence,
      conferenceLocation: @document.conference_location.presence,
      conferenceDate: @document.date_conference&.iso8601,
      presenter: @document.presenter.presence,
      notes: @document.notes.presence,
      authors: @document.authors.map do |author|
        { id: author.id, name: author.name, affiliation: author.affiliation, org: author.user&.org, email: author.email }
      end,
      contact: @document.user && person(@document.user),
      reviewers: reviewers
    }
  end

  private

  def person(user)
    { name: user.name, org: user.org, email: user.email }
  end

  def reviewers
    REVIEWER_ROLES.flat_map do |role|
      @document.roles.select { |r| r.name == role.to_s }.flat_map(&:users).sort_by { |user| user.name.to_s }
               .map { |user| person(user).merge(role: reviewer_role_label(role, @document)) }
    end
  end
end
