# frozen_string_literal: true

require 'rails_helper'

RSpec.describe FetchManagedDocuments, type: :model do
  it 'returns no documents if user is neither branch head or group leader' do
    user = users(:member1)
    expect(user.manages_documents?).to be_falsy
    expect(FetchManagedDocuments.new(Document.not_status_completed, user).call).to eq([])
    expect(FetchManagedDocuments.new(Document.status_completed, user).call).to eq([])
  end

  it 'returns all documents if user is branch mgmt' do
    user = users(:branch_final)
    expect(user.branch_mgmt?).to be_truthy
    expect(FetchManagedDocuments.new(Document.all, user).call.count).to eq(Document.all.count)
  end

  it 'returns group documents if user is group leader' do
    user = users(:one)
    expect(user.group_leader?).to be_truthy
    expect(user.groups.count).to eq(1)
    expect(FetchManagedDocuments.new(Document.all, user).call.count).to eq(
      user.groups.first.subject.documents.count
    )
  end

  it 'returns documents from all groups that a user is a leader of' do
    user = users(:combo_mgmt)
    count1 = user.groups.first.subject.documents.reject { |x| x.status == 'completed' }.count
    count2 = user.groups.last.subject.documents.reject { |x| x.status == 'completed' }.count
    expect(FetchManagedDocuments.new(Document.not_status_completed, user).call.count).to eq(count1 + count2)

    count1 = user.groups.first.subject.documents.select { |x| x.status == 'completed' }.count
    count2 = user.groups.last.subject.documents.select { |x| x.status == 'completed' }.count
    expect(FetchManagedDocuments.new(Document.status_completed, user).call.count).to eq(count1 + count2)
  end
end
