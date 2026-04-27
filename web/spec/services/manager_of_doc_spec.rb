# frozen_string_literal: true

require 'rails_helper'

RSpec.describe ManagerOfDoc, type: :model do
  it 'branch mgmt manages all docs regardless of subject' do
    user = users(:one)
    user.mgmt = 1
    expect(ManagerOfDoc.new(documents(:two), user).call).to be_truthy
    expect(ManagerOfDoc.new(documents(:srg), user).call).to be_truthy
  end

  it 'srg_mgmt manages only space radiation docs' do
    user = users(:srg_mgmt)
    expect(ManagerOfDoc.new(documents(:one), user).call).to be_falsy
    expect(ManagerOfDoc.new(documents(:srg), user).call).to be_truthy
  end

  it 'composites mgmt manages only composites docs' do
    user = users(:one)
    expect(ManagerOfDoc.new(documents(:three), user).call).to be_truthy
    expect(ManagerOfDoc.new(documents(:srg), user).call).to be_falsy
  end

  it 'metals mgmt manages only metals docs' do
    user = users(:metals_mgmt)
    expect(ManagerOfDoc.new(documents(:two), user).call).to be_truthy
    expect(ManagerOfDoc.new(documents(:three), user).call).to be_falsy
  end
end
