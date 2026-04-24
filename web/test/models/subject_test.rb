# frozen_string_literal: true

require 'test_helper'

class SubjectTest < ActiveSupport::TestCase
  test 'validates presence, length, and uniqueness of name' do
    subject = subjects(:one)

    subject.name = nil
    assert_not subject.valid?
    assert_includes subject.errors[:name], "can't be blank"

    subject.name = 'PU'
    assert_not subject.valid?
    assert_includes subject.errors[:name], 'is too short (minimum is 3 characters)'

    subject.name = 'Alice Through The Looking Glass where she meets the white rabbit'
    assert_not subject.valid?
    assert_includes subject.errors[:name], 'is too long (maximum is 35 characters)'

    subject2 = Subject.new(name: subjects(:two).name)
    assert_not subject2.valid?
    assert_includes subject2.errors[:name], 'has already been taken'
  end

  test 'is valid without a group' do
    assert subjects(:eight).valid?
  end

  test 'falls back to name if display_name is falsy' do
    subject = subjects(:one)
    subject.display_name = nil
    assert_equal subject.name, subject.display_name

    subject.display_name = ''
    assert_equal subject.name, subject.display_name
  end
end
