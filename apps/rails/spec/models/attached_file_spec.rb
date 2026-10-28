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

  describe 'download availability' do
    let(:attached_file) { described_class.new }
    let(:service) { double('storage service') }
    let(:blob) { double('blob', key: 'sensitive-file', service: service) }
    let(:attachment) { double('attachment', attached?: true, blob: blob) }

    it 'enables downloads only when the storage service confirms the file exists' do
      allow(attached_file).to receive(:my_content).and_return(attachment)
      allow(service).to receive(:exist?).with('sensitive-file').and_return(true)
      expect(attached_file.content_file_available?).to be(true)

      allow(service).to receive(:exist?).with('sensitive-file').and_return(false)
      expect(attached_file.content_file_available?).to be(false)
    end

    it 'disables downloads when no attachment exists' do
      allow(attached_file).to receive(:my_content).and_return(double('attachment', attached?: false))
      expect(attached_file.content_file_available?).to be(false)
    end
  end
end
