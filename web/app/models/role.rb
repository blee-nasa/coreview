# frozen_string_literal: true

# See Documentation for Rolify Gem
class Role < ApplicationRecord
  has_and_belongs_to_many :users, join_table: 'users_roles'

  belongs_to :resource,
             polymorphic: true,
             optional: true

  validates :resource_type,
            inclusion: { in: Rolify.resource_types },
            allow_nil: true

  scopify

  ROLE_TYPES = %i[corr_author branch_final branch_first chair_reviewer member_reviewer]

  def self.other_than_author
    ROLE_TYPES - %i[corr_author]
  end
end
