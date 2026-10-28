require 'rails_helper'

RSpec.describe Document, type: :model do
  describe '#redact_files' do
    it 'removes the blobs while retaining the document and attachment records' do
      document = create_document_with_files(1)
      revisions = document.attached_files.to_a
      blobs = revisions.map { |revision| revision.my_content.blob }

      expect { document.redact_files }.not_to change { [Document.count, AttachedFile.count] }
      expect(blobs.map { |blob| blob.service.exist?(blob.key) }).to all(be(false))
    end

    it 'removes all blobs of a document with multiple attachments when redacted' do
      document = create_document_with_files(3)
      revisions = document.attached_files.to_a
      blobs = revisions.map { |revision| revision.my_content.blob }

      document.redact_files

      expect(revisions.all? { |revision| AttachedFile.exists?(revision.id) }).to be(true)
      expect(blobs.map { |blob| blob.service.exist?(blob.key) }).to all(be(false))
    end
  end

  def create_document_with_files(count)
    user = FactoryBot.create(:user, phone: '555-555-5555', org: 'NASA', affiliation: 'Test')
    subject = Subject.find_or_create_by!(name: 'General_Engineering')
    document = described_class.new(
      title: 'Redaction test document',
      user: user,
      subject: subject,
      category: :TM,
      status: :DS_SUBMITTED
    )
    document.save!(validate: false)

    count.times do |index|
      revision = document.attached_files.build(label: "Test file #{index}", submitted_by_author: true)
      revision.my_content.attach(
        io: StringIO.new("Sensitive test content #{index}"),
        filename: "redaction-test-#{index}.txt",
        content_type: 'text/plain'
      )
      revision.save!(validate: false)
    end

    document
  end
end
