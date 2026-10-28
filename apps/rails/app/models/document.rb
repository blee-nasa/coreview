# frozen_string_literal: true

class Document < ApplicationRecord
  include TranslateEnum

  belongs_to :user
  belongs_to :subject
  resourcify

  scope :submitted_by_user, ->(user) { where('user_id = ?', user.id) }
  scope :by_subject, ->(subject) { where('subject_id = ?', subject.id) }

  attr_accessor :my_select

  before_validation :sanitize_title
  before_destroy :delete_attached_files

  has_many :authors, inverse_of: :document, dependent: :destroy
  has_many :events, -> { order(time_stamp: :asc) }, inverse_of: :document, dependent: :destroy

  accepts_nested_attributes_for :authors,
                                allow_destroy: true,
                                reject_if: ->(attrs) { attrs['name'].blank? }

  has_many :attached_files, inverse_of: :document, dependent: :destroy
  accepts_nested_attributes_for :attached_files,
                                allow_destroy: true,
                                reject_if: ->(attrs) { attrs['my_content'].blank? }

  enum :status, { DS_SUBMITTED: 1, DS_REVIEWERS_ASSIGNED: 2,
                  DS_FIRST_BRANCH_REV_ENDED: 3, DS_RETURNED_TO_AUTHOR: 4,
                  DS_REVIEWERS_APPROVED: 5, completed: 6 }, prefix: true, scopes: true

  enum :category, { TM: 4, TP: 3, CR: 7, CP: 8, SP: 12, Abstract: 11, Journal_article: 1, Conf_paper: 5,
                    Conf_poster: 13, Conf_presentation: 6, Video: 9, Book: 2, Website: 14, Other: 10 },
       prefix: true, scopes: false
  translate_enum :category

  validates :title, presence: true, length: { maximum: 500, message: "is too long (maximum is 500 characters)" }
  validates :category, :authors, :attached_files, presence: true

  validates :other_doc_type, presence: true, if: proc { |u| u.category.eql? 'Other' }

  validate :date_due_cannot_be_in_the_past, on: :create
  validate :date_conference_cannot_be_in_the_past, on: :create

  validates :other, presence: { message: 'subject category must be specified' },
                    if: proc { |d| d.subject&.name == 'Other' }, on: :create

  def self.ransackable_attributes(auth_object = nil)
    super + %w[title subject_id user_id created_at updated_at category status]
  end

  def self.ransackable_associations(auth_object = nil)
    %w[subject user authors]
  end

  def author_names
    authors.reload.map(&:name).compact.reject(&:blank?).join(', ')
  end

  def final_review_end_date
    events.find_by(e_type: :final_review_ends)&.time_stamp
  end

  def review_ended_or_created_date
    final_review_end_date || created_at
  end

  def my_next
    reviewers_arry = my_roles
    if subject.name?('Space_Radiation')
      reviewers_arry.include?('branch_first') && (sent_to_branch_1st? == false) ? 'first' : 'final'
    else
      reviewers_arry.include?('chair_reviewer') && (sent_to_committee? == false) ? 'committee' : 'final'
    end
  end

  def document_subject
    if subject.name?('Other') && !other.blank?
      "#{subject.name}:  #{other}"
    else
      subject.name.humanize
    end
  end

  def first_review?
    return false if events.empty?

    %w[sent_to_branch_1st branch_1st_returned_to_author].include?(events.last.e_type)
  end

  def editorial_review?
    return false if events.empty?

    %w[sent_to_committee committee_returned_to_author].include?(events.last.e_type)
  end

  def first_branch_ended?
    if subject.name?('Space_Radiation')
      sent_to_branch_final?
    else
      sent_to_committee? || sent_to_branch_final?
    end
  end

  def editorial_review_ended?
    if subject.name?('Space_Radiation')
      sent_to_branch_1st? || sent_to_branch_final?
    else
      sent_to_branch_final?
    end
  end

  def member_name_email
    arry1 = User.with_role(:member_reviewer, self).pluck(:name)
    arry2 = User.with_role(:member_reviewer, self).pluck(:email)
    arry1.zip(arry2)
  end

  def org_name
    if subject.name?('Space_Radiation')
      'SRG'
    elsif subject.name?('Metallic_Materials')
      'Metallic Materials Group'
    elsif subject.name?('Composite_Materials')
      'Composite Materials Group'
    else
      'DDTR branch'
    end
  end

  def corr_author
    user
  end

  def create_event(etype)
    Event.create(document_id: id, time_stamp: Time.now, e_type: etype)
  end

  def redact_files
    attached_files.each(&:delete_uploads)
  end

  def sent_to_branch_final?
    events.pluck(:e_type).include?('sent_to_branch_final')
  end

  private

  def sanitize_title
    return if title.blank?

    self.title = title.gsub(/[^[:print:]\s]/, '').strip.squeeze(' ')
  end

  def sent_to_branch_1st?
    events.pluck(:e_type).include?('sent_to_branch_1st')
  end

  def sent_to_committee?
    events.pluck(:e_type).include?('sent_to_committee')
  end

  def my_roles
    roles.pluck(:name)
  end

  def delete_attached_files
    attached_files.each do |af|
      af.delete_content
      af.delete_notes
    end
  end

  def date_due_cannot_be_in_the_past
    return unless date_due.present? && date_due < Date.today

    errors.add(:due_date, "can't be in the past")
  end

  def date_conference_cannot_be_in_the_past
    return unless date_conference.present? && date_conference < Date.today

    errors.add(:conference_date, "can't be in the past")
  end
end
