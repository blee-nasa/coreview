# frozen_string_literal: true

require 'rails_helper'

RSpec.describe User, type: :model do
  it 'responds to email' do
    user = User.new(email: 'user@example.com')
    expect(user).to respond_to(:email)
    expect(user.email).to match('user@example.com')
  end

  it 'may have documents' do
    user = users(:author)
    expect(user.documents.count).to eq(4)
    expect(user.author?(user.documents[0])).to be_truthy
    expect(user.author?(user.documents[1])).to be_truthy
    expect(user.author?(user.documents[2])).to be_truthy
    expect(user.author?(user.documents[3])).to be_truthy
  end

  it 'can manage group or branch' do
    user = users(:author)
    expect(user.group_leader?).to be_falsy
    expect(user.manages_documents?).to be_falsy

    user = users(:srg_mgmt)
    expect(user.group_leader?).to be_truthy
    expect(user.manages_documents?).to be_truthy
    expect(user.subject_of_group_leader).to eq(subjects(:four).name)

    user = users(:metals_mgmt)
    expect(user.group_leader?).to be_truthy
    expect(user.subject_of_group_leader).to eq(subjects(:two).name)
    expect(user.manages_documents?).to be_truthy

    user = users(:one)
    expect(user.group_leader?).to be_truthy
    expect(user.subject_of_group_leader).to eq(subjects(:one).name)
    expect(user.manages_documents?).to be_truthy

    user = users(:branch_final)
    expect(user.branch_mgmt?).to be_truthy
    expect(user.manages_documents?).to be_truthy
  end
end
