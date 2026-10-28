require 'rails_helper'

RSpec.describe DocumentPolicy do

  let(:user) { User.new }

  subject { described_class }

  permissions ".scope" do
    pending "add some examples to (or delete) #{__FILE__}"
  end

  permissions :show? do
    pending "add some examples to (or delete) #{__FILE__}"
  end

  permissions :create? do
    pending "add some examples to (or delete) #{__FILE__}"
  end

  permissions :update? do
    pending "add some examples to (or delete) #{__FILE__}"
  end

  permissions :destroy? do
    pending "add some examples to (or delete) #{__FILE__}"
  end

  describe '#redact?' do
    let(:document) { instance_double(Document, user_id: 1) }

    it 'allows the original uploader to redact a document' do
      uploader = User.new(id: 1)
      expect(described_class.new(uploader, document).redact?).to be(true)
    end

    it 'allows branch managers to redact a document' do
      manager = User.new(mgmt: true)
      expect(described_class.new(manager, document).redact?).to be(true)
    end

    it 'denies other users from redacting a document' do
      other_user = User.new(id: 2)
      expect(described_class.new(other_user, document).redact?).to be(false)
    end
  end
end
