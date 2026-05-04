# frozen_string_literal: true

require 'test_helper'

# Tests covering Issue #2: allow uploads / metadata edits after final branch approval.
class DocumentPolicyTest < ActiveSupport::TestCase
  # --- edit? / update? after final approval ---

  test 'edit? permits the corresponding author after final branch approval' do
    user = users(:author)
    document = documents(:final_approved)
    policy = DocumentPolicy.new(user, document)

    assert policy.edit?
  end

  test 'edit? still denies non-owners after final branch approval' do
    user = users(:member2) # Not the corresponding author
    document = documents(:final_approved)
    policy = DocumentPolicy.new(user, document)

    refute policy.edit?
  end

  test 'update? permits the corresponding author after final branch approval' do
    user = users(:author)
    document = documents(:final_approved)
    policy = DocumentPolicy.new(user, document)

    assert policy.update?
  end

  # --- create_attached_file? after final approval ---

  test 'create_attached_file? permits the corresponding author after final branch approval' do
    user = users(:author)
    document = documents(:final_approved)
    policy = DocumentPolicy.new(user, document)

    assert policy.create_attached_file?
  end

  test 'create_attached_file? denies users who are not the corresponding author' do
    user = users(:member2) # Not the corresponding author
    document = documents(:final_approved)
    policy = DocumentPolicy.new(user, document)

    refute policy.create_attached_file?
  end

  # --- edit? / update? / create_attached_file? after completed ---

  test 'edit? permits the corresponding author after completed' do
    user = users(:author)
    document = documents(:completed_by_author)
    policy = DocumentPolicy.new(user, document)

    assert policy.edit?
  end

  test 'edit? still denies non-owners after completed' do
    user = users(:member2)
    document = documents(:completed_by_author)
    policy = DocumentPolicy.new(user, document)

    refute policy.edit?
  end

  test 'update? permits the corresponding author after completed' do
    user = users(:author)
    document = documents(:completed_by_author)
    policy = DocumentPolicy.new(user, document)

    assert policy.update?
  end

  test 'create_attached_file? permits the corresponding author after completed' do
    user = users(:author)
    document = documents(:completed_by_author)
    policy = DocumentPolicy.new(user, document)

    assert policy.create_attached_file?
  end

  test 'create_attached_file? denies non-owners after completed' do
    user = users(:member2)
    document = documents(:completed_by_author)
    policy = DocumentPolicy.new(user, document)

    refute policy.create_attached_file?
  end
end
