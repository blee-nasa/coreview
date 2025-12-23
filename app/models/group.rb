# frozen_string_literal: true

# Special Interest Groups defined by a subject and one or more group-leaders
class Group < ApplicationRecord
  # Associations
  belongs_to :subject
  has_many :managers, dependent: :delete_all
  has_many :users, -> { distinct }, through: :managers

  # Validations
  validates :name, presence: true, length: { in: 3..35 }, uniqueness: true
  validates :subject, presence: true, uniqueness: true
  validate :managers_not_blank

  private

  def managers_not_blank
    return true unless managers.empty?

    errors.add(:managers, "can't be blank")
  end
end
