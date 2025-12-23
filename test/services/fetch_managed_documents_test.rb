# frozen_string_literal: true

require 'test_helper'

# Test service object that returns a Document::ActiveRecord_Relation containing documents that are managed by the user
class FetchManagedDocumentsTest < ActiveSupport::TestCase
  test 'returns no documents if user is neither branch head or group leader' do
    # user is neither branch mgmt or group leader
    user = users(:member1)
    assert_not user.manages_documents?

    # try to fetch in-review documents
    assert_equal user.documents.reject { |x| x.status == 'completed' }.count, 2
    assert_equal FetchManagedDocuments.new(Document.not_status_completed, user).call, []

    # try to fetch completed documents
    assert_equal user.documents.select { |x| x.status == 'completed' }.count, 2
    assert_equal FetchManagedDocuments.new(Document.status_completed, user).call, []
  end

  test 'returns all documents if user is  branch mgmt' do
    # user is branch mgmt
    user = users(:branch_final)
    assert user.branch_mgmt?

    assert_equal FetchManagedDocuments.new(Document.all, user).call.count, Document.all.count
  end


  test 'returns group documents if user is  group leader' do
    # user is leader of composites group
    user = users(:one)
    assert user.group_leader?
    assert_equal user.groups.count, 1

    assert_equal FetchManagedDocuments.new(Document.all, user).call.count,
                 user.groups.first.subject.documents.count
  end

  test 'returns documents from all groups that a user is a leader of' do
    # user is leader of 2 groups
    user = users(:combo_mgmt)

    # fetch in-review documents
    count1 = user.groups.first.subject.documents.reject { |x| x.status == 'completed' }.count
    count2 = user.groups.last.subject.documents.reject { |x| x.status == 'completed' }.count
    assert_equal FetchManagedDocuments.new(Document.not_status_completed, user).call.count, count1 + count2

    # fetch completed documents
    count1 = user.groups.first.subject.documents.select { |x| x.status == 'completed' }.count
    count2 = user.groups.last.subject.documents.select { |x| x.status == 'completed' }.count
    assert_equal FetchManagedDocuments.new(Document.status_completed, user).call.count, count1 + count2
  end

end
