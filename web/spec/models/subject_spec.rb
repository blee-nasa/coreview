# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Subject, type: :model do
  it 'validates presence, length, and uniqueness of name' do
    subject = subjects(:one)

    subject.name = nil
    expect(subject).not_to be_valid
    expect(subject.errors[:name]).to include("can't be blank")

    subject.name = 'PU'
    expect(subject).not_to be_valid
    expect(subject.errors[:name]).to include('is too short (minimum is 3 characters)')

    subject.name = 'Alice Through The Looking Glass where she meets the white rabbit'
    expect(subject).not_to be_valid
    expect(subject.errors[:name]).to include('is too long (maximum is 35 characters)')

    subject2 = Subject.new(name: subjects(:two).name)
    expect(subject2).not_to be_valid
    expect(subject2.errors[:name]).to include('has already been taken')
  end

  it 'is valid without a group' do
    expect(subjects(:eight)).to be_valid
  end

  it 'falls back to name if display_name is falsy' do
    subject = subjects(:one)
    subject.display_name = nil
    expect(subject.display_name).to eq(subject.name)

    subject.display_name = ''
    expect(subject.display_name).to eq(subject.name)
  end
end
