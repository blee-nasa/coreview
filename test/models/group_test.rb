# frozen_string_literal: true

require 'test_helper'

class GroupTest < ActiveSupport::TestCase
  test 'group must have at least one manager' do
    group = Group.new(name: 'my_group', subject: subjects(:three))
    assert_not group.valid?
    assert_includes group.errors[:managers], "can't be blank"
  end

  test 'group name must be unique and at least 3 characters long' do
    group = groups(:one)

    # Test for blank name
    group.name = ''
    assert_not group.valid?
    assert_includes group.errors[:name], "can't be blank"

    # Test for name too short
    group.name = 'PU'
    assert_not group.valid?
    assert_includes group.errors[:name], 'is too short (minimum is 3 characters)'

    # Test for name uniqueness
    group.name = 'SRG'
    assert_not group.valid?
    assert_includes group.errors[:name], 'has already been taken'
  end

  test 'group must have a unique subject' do
    group = groups(:one)

    # Test for missing subject
    group.subject = nil
    assert_not group.valid?
    assert_includes group.errors[:subject], 'must exist'

    # Test for subject uniqueness across groups
    group.subject = groups(:two).subject
    assert_not group.valid?
    assert_includes group.errors[:subject], 'has already been taken'
  end

  test 'a user can belong to multiple groups' do
    user = users(:member1)
    group1 = groups(:one)
    group2 = groups(:two)

    group1.users << user
    group2.users << user

    # Validate both groups are valid
    assert group1.valid?
    assert group2.valid?
  end

  test 'a user cannot be added to the same group more than once' do
    user = users(:member1)
    group = groups(:one)

    # Add user to the group
    group.users << user
    initial_count = group.users.count

    # Attempt to add the same user again
    group.users << user
    assert_equal initial_count, group.users.count, "User was added to the group more than once"
  end
end
