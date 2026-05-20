# frozen_string_literal: true

# Nested resource of Document class
class Author < ApplicationRecord
  belongs_to :document
  belongs_to :user, optional: true
end
