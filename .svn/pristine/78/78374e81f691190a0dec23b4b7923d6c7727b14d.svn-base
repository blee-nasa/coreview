# frozen_string_literal: true

require 'test_helper'

class UserTest < ActiveSupport::TestCase
  test 'may have documents' do
    user = users(:author)
    assert_equal user.documents.count, 4
    assert user.author?(user.documents[0])
    assert user.author?(user.documents[1])
    assert user.author?(user.documents[2])
    assert user.author?(user.documents[3])
  end

  test 'can manage group or branch' do
    user = users(:author)
    assert_not user.group_leader?
    assert_not user.manages_documents?

    user = users(:srg_mgmt)
    assert user.group_leader?
    assert user.manages_documents?
    assert_equal user.subject_of_group_leader, subjects(:four).name

    user = users(:metals_mgmt)
    assert user.group_leader?
    assert_equal user.subject_of_group_leader, subjects(:two).name
    assert user.manages_documents?

    user = users(:one)   # composites group leader
    assert user.group_leader?
    assert_equal user.subject_of_group_leader, subjects(:one).name
    assert user.manages_documents?

    user = users(:branch_final)    #mgmt = 1
    assert user.branch_mgmt?
    assert user.manages_documents?
  end
end
