# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Group, type: :model do
  it 'group must have at least one manager' do
    group = Group.new(name: 'my_group', subject: subjects(:three))
    expect(group).not_to be_valid
    expect(group.errors[:managers]).to include("can't be blank")
  end

  it 'group name must be unique and at least 3 characters long' do
    group = groups(:one)

    group.name = ''
    expect(group).not_to be_valid
    expect(group.errors[:name]).to include("can't be blank")

    group.name = 'PU'
    expect(group).not_to be_valid
    expect(group.errors[:name]).to include('is too short (minimum is 3 characters)')

    group.name = 'SRG'
    expect(group).not_to be_valid
    expect(group.errors[:name]).to include('has already been taken')
  end

  it 'group must have a unique subject' do
    group = groups(:one)

    group.subject = nil
    expect(group).not_to be_valid
    expect(group.errors[:subject]).to include('must exist')

    group.subject = groups(:two).subject
    expect(group).not_to be_valid
    expect(group.errors[:subject]).to include('has already been taken')
  end

  it 'a user can belong to multiple groups' do
    user = users(:member1)
    group1 = groups(:one)
    group2 = groups(:two)

    group1.users << user
    group2.users << user

    expect(group1).to be_valid
    expect(group2).to be_valid
  end

  it 'a user cannot be added to the same group more than once' do
    user = users(:member1)
    group = groups(:one)

    group.users << user
    initial_count = group.users.count

    group.users << user
    expect(group.users.count).to eq(initial_count)
  end
end
