# frozen_string_literal: true

# Every document has a subject and every group has a subject
class Subject < ApplicationRecord

  include RailsSortable::Model
  set_sortable :sort # Indicate a sort column
  # without_updating_timestamps: true, # If you do NOT want timestamps to be updated on sorting
  # without_validations: true # If you do NOT want validations to be run on sorting

  # Associations
  has_many :documents, -> { order(created_at: :desc) }
  has_one :group

  # Validations
  validates :name, presence: true, length: { in: 3..35 }, uniqueness: true

  # Instance methods
  def name?(str)
    name.eql?(str)
  end

  def display_name
    display = super
    display.nil? || display.empty? ? name : display
  end
end
