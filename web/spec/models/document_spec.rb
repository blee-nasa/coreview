# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Document, type: :model do
  def build_document
    doc = Document.new title: 'composites for idiots', category: 'TM', subject: subjects(:one)
    doc.user = users(:author)
    doc.authors << Author.new(name: 'Badavi', affiliation: 'ODU', extension: '41410', email: 'badavi@nasa.gov')
    af = AttachedFile.new
    af.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    doc.attached_files << af
    doc
  end

  it 'can save document' do
    expect(build_document.save).to be_truthy
  end

  it 'must have at least one attached file' do
    doc = build_document
    doc.attached_files.delete(doc.attached_files.first)
    expect(doc.save).to be_falsy
  end

  it 'must have at least one author' do
    doc = build_document
    doc.authors.delete(doc.authors.first)
    expect(doc.save).to be_falsy
  end

  it 'must have owner' do
    doc = build_document
    doc.user = nil
    expect(doc.save).to be_falsy
  end

  it 'can have events' do
    doc = build_document
    doc.save

    doc.create_event(:sent_to_branch_1st)
    expect(doc.events.count).to eq(1)
    expect(doc.first_review?).to be_truthy

    doc.create_event(:branch_1st_returned_to_author)
    expect(doc.events.count).to eq(2)
    expect(doc.first_review?).to be_truthy
    expect(doc.first_branch_ended?).to be_falsy

    doc.create_event(:sent_to_committee)
    expect(doc.first_branch_ended?).to be_truthy
    expect(doc.events.count).to eq(3)
    expect(doc.editorial_review?).to be_truthy

    doc.create_event(:committee_returned_to_author)
    expect(doc.events.count).to eq(4)
    expect(doc.editorial_review?).to be_truthy
    expect(doc.editorial_review_ended?).to be_falsy

    doc.create_event(:sent_to_branch_final)
    expect(doc.editorial_review_ended?).to be_truthy
    expect(doc.events.count).to eq(5)
    expect(doc.sent_to_branch_final?).to be_truthy

    doc.create_event(:branch_final_returned_to_author)
    expect(doc.events.count).to eq(6)
    expect(doc.sent_to_branch_final?).to be_truthy

    doc.create_event(:sent_to_branch_final)
    expect(doc.events.count).to eq(7)
    expect(doc.sent_to_branch_final?).to be_truthy

    doc.create_event(:final_review_ends)
    expect(doc.events.count).to eq(8)
  end

  it 'radiation doc has first after committee review' do
    doc = build_document
    doc.save
    u = users(:branch_first)
    u.add_role :branch_first, doc
    doc.subject = subjects(:four)
    doc.create_event(:sent_to_committee)
    expect(doc.my_next).to eq('first')
    u.remove_role :branch_first, doc
    expect(doc.my_next).to eq('final')
  end

  it 'other docs (i.e., not radiation) have committee after first review' do
    doc = build_document
    doc.save
    u = users(:chair)
    u.add_role :chair_reviewer, doc
    doc.create_event(:sent_to_branch_1st)
    expect(doc.my_next).to eq('committee')
    u.remove_role :chair_reviewer, doc
    expect(doc.my_next).to eq('final')
  end

  it 'document has subject' do
    doc = build_document
    expect(doc.document_subject).to eq('Composite materials')
    doc.subject = subjects(:two)
    expect(doc.document_subject).to eq('Metallic materials')
    doc.subject = subjects(:four)
    expect(doc.document_subject).to eq('Space radiation')
    doc.subject = subjects(:eight)
    doc.other = 'Silly Stuff'
    expect(doc.document_subject).to eq('Other:  Silly Stuff')
  end
end
