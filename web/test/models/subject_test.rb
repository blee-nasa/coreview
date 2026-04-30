# frozen_string_literal: true

require 'test_helper'

class SubjectTest < ActiveSupport::TestCase
  test 'validates presence, length, and uniqueness of name' do
    subject = subjects(:one)

    # Test for blank name
    subject.name = nil
    assert_not subject.valid?
    assert_includes subject.errors[:name], "can't be blank"

    # Test for name too short
    subject.name = 'PU'
    assert_not subject.valid?
    assert_includes subject.errors[:name], 'is too short (minimum is 3 characters)'

    # Test for name too long
    subject.name = 'Alice Through The Looking Glass where she meets the white rabbit'
    assert_not subject.valid?
    assert_includes subject.errors[:name], 'is too long (maximum is 35 characters)'

    # Test for uniqueness of name
    subject.name = subjects(:two).name
    subject2 = Subject.new(name: subjects(:two).name)
    assert_not subject2.valid?
    assert_includes subject2.errors[:name], 'has already been taken'
  end

  test 'can be ordered by sort column' do
    subject_list = Subject.order('sort ASC')

    # Test if first subject is the one with the lowest sort value
    assert_equal subject_list.first&.name, subjects(:one).name # assigned sort order of 0 in fixtures
    # Test if last subject is the one with the highest sort value
    assert_equal subject_list.last&.name, subjects(:eight).name # assigned sort order of 9 in fixtures
  end

  test 'can belong to one or no group' do
    subject = subjects(:four)

    # Test if subject belongs to a group
    assert_equal subject.group, groups(:three)
    assert subject.valid?

    subject = subjects(:eight)

    # Test if subject doesn't belong to any group
    assert_nil subject.group
    assert subject.valid?
  end
end
