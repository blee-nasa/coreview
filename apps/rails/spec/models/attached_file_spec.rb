require 'rails_helper'

RSpec.describe AttachedFile, type: :model do
  describe 'version_tag enum' do
    it 'defines the expected tag values' do
      expect(AttachedFile.version_tags).to eq(
        'branch_approved' => 1,
        'strives_approved' => 2,
        'submitted_to_journal' => 3,
        'accepted_by_journal' => 4
      )
    end

    it 'defaults version_tag to nil for a new record' do
      af = AttachedFile.new
      expect(af.version_tag).to be_nil
    end

    it 'accepts a valid version_tag value' do
      af = AttachedFile.new(version_tag: :branch_approved)
      expect(af.tag_branch_approved?).to be true
    end
  end
end
