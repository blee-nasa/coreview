# frozen_string_literal: true

# Non-persisted class used for assigning reviewers to a document
class Assignment
  include ActiveModel::Validations
  include ActiveModel::Conversion
  extend ActiveModel::Naming
  attr_accessor :doc_id
  attr_accessor :corr_author_id, :branch_first_id, :chair_id, :branch_final_id, :member1_id, :member2_id, :member3_id,
                :member4_id, :member5_id
  # Only BranchFinal is required
  validates :branch_final_id, presence: true
  validates :chair_id, presence: { message: 'person is required if committee members are assigned' },
            unless: proc { |u| u.member_ids.empty? }
  # If reviewers reassigned then must have first reviewer if doc currently in 1st review
  validates :branch_first_id, presence: { message: 'reviewer cannot be blank because first review is in progress' },
            if: proc { |u| u.document.first_review? }
  # If reviewers reassigned then must have chair if doc currently in editorial review
  validates :chair_id, presence: { message: 'person cannot be blank because committee review is in progress' },
            if: proc { |u| u.document.editorial_review? }
  validate :good_committee
  validate :author_not_reviewer

  def initialize(attributes = {})
    attributes.each do |name, value|
      send("#{name}=", value)
    end
  end

  def document
    Document.find(doc_id)
  end

  def committee_ids
    [chair_id, member1_id, member2_id, member3_id,
     member4_id, member5_id].reject(&:blank?).map(&:to_i)
  end

  def member_ids
    [member1_id, member2_id, member3_id,
     member4_id, member5_id].reject(&:blank?).map(&:to_i)
  end

  def branch_first_name
    User.find_by_id(branch_first_id)&.name
  end

  def branch_final_name
    User.find_by_id(branch_final_id)&.name
  end

  def potential_final_reviewers
    doc = Document.find(doc_id)
    collection = User.where(mgmt:1).to_a - [doc.user]
    if doc.subject.name?('Space_Radiation')
      u = User.find_by_email(ENV['RADIATION_RECIPIENT'])
      collection += [u] if u
    end
    collection
  end

  def persisted?
    false
  end

  private

  def good_committee
    return if committee_ids.empty?

    a = committee_ids
    if a.uniq.length != a.length
      errors.add :base, 'Same person cannot be assigned to editorial committee more than once.'
    elsif a.include?(corr_author_id.to_i)
      errors.add :base, 'corresponding author cannot be on the editorial committee.'
    end
  end

  def author_not_reviewer
    return unless branch_first_id.to_i == document.user.id.to_i || branch_final_id.to_i == document.user.id.to_i

    errors.add :base, 'author cannot be first or final reviewer'
  end
end