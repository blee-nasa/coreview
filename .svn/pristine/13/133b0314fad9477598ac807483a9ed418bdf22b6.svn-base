# frozen_string_literal: true

require 'test_helper'

class DocumentTest < ActiveSupport::TestCase
  def my_setup
    doc = Document.new title: 'composites for idiots', category: 'TM', subject: subjects(:one)
    doc.user = users(:author)
    doc.authors << Author.new(name: 'Badavi', affiliation: 'ODU', extension: '41410', email: 'badavi@nasa.gov')
    af = AttachedFile.new
    af.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    doc.attached_files << af
    doc
  end

  test 'can save document' do
    doc = my_setup
    assert doc.save, 'did not save document'
  end

  test 'must have at least one attached file' do
    doc = my_setup
    af = doc.attached_files.first
    doc.attached_files.delete(af)
    assert_not doc.save, 'saved document without attached file'
  end

  test 'must have at least one author' do
    doc = my_setup
    author = doc.authors.first
    doc.authors.delete(author)
    assert_not doc.save, 'saved document without author'
  end

  test 'must have owner' do
    doc = my_setup
    doc.user = nil
    assert_not doc.save, 'saved document without user'
  end

  test 'can have events' do
    doc = my_setup
    assert doc.save
    doc.create_event(:sent_to_branch_1st)
    assert_equal doc.events.count, 1,  'sent_to_branch_1st event not added to document'
    assert doc.first_review?, 'did not return that document was in first review'

    doc.create_event(:branch_1st_returned_to_author)
    assert_equal doc.events.count, 2,  'branch_1st_returned_to_author event not added to document'
    assert doc.first_review?, 'did not return that document was in first review'
    assert_not doc.first_branch_ended?, 'returned incorrectly that branch_1st had ended'

    doc.create_event(:sent_to_committee)
    assert doc.first_branch_ended?, 'returned incorrectly that branch_1st had not ended'
    assert_equal doc.events.count, 3,  'sent_to_committee event not added to document'
    assert doc.editorial_review?, 'did not return that document was in committee review'

    doc.create_event(:committee_returned_to_author)
    assert_equal doc.events.count, 4,  'committee_returned_to_author event not added to document'
    assert doc.editorial_review?, 'did not return that document was in first review'
    assert_not doc.editorial_review_ended?, 'returned incorrectly that committee review ended'

    doc.create_event(:sent_to_branch_final)
    assert doc.editorial_review_ended?, 'returned incorrectly that committee review has not ended'
    assert_equal doc.events.count, 5, 'sent_to_branch_final event not added to document'
    assert doc.sent_to_branch_final?, 'did not return that document had been sent to final review'

    doc.create_event(:branch_final_returned_to_author)
    assert_equal doc.events.count, 6, 'branch_final_returned_to_author event not added to document'
    assert doc.sent_to_branch_final?, 'did not return that document had been sent to final review'

    doc.create_event(:sent_to_branch_final)
    assert_equal doc.events.count, 7, 'sent_to_branch_final event not added to document'
    assert doc.sent_to_branch_final?, 'did not return that document had been sent to final review'

    doc.create_event(:final_review_ends)
    assert_equal doc.events.count, 8, 'final_review_ends event not added to document'
  end

  test 'radiation doc has first after committee review' do
    doc = my_setup
    assert doc.save
    u = users(:branch_first)
    u.add_role :branch_first, doc
    doc.subject = subjects(:four)
    doc.create_event(:sent_to_committee)
    assert_equal doc.my_next, 'first', 'did not return first as review after radiation committee'
    # special case is that document goes to final if no first reviewer is assigned
    u.remove_role :branch_first, doc
    assert_equal doc.my_next, 'final', 'did not return final as review after radiation committee'
  end

  test 'other docs (i.e., not radiation) have committee after first review' do
    doc = my_setup
    assert doc.save
    u = users(:chair)
    u.add_role :chair_reviewer, doc
    doc.create_event(:sent_to_branch_1st)
    assert_equal doc.my_next, 'committee', 'did not return committee as review after first'
    # special case is that document goes to final if no chair is assigned
    u.remove_role :chair_reviewer, doc
    assert_equal doc.my_next, 'final', 'did not return final as review after first when no chair assigned'
  end

  test 'document has subject' do
    doc = my_setup
    assert_equal doc.document_subject, 'Composite materials'
    doc.subject = subjects(:two)
    assert_equal doc.document_subject, 'Metallic materials'
    doc.subject = subjects(:four)
    assert_equal doc.document_subject, 'Space radiation'
    doc.subject = subjects(:eight)  # subject is other
    doc.other = 'Silly Stuff'
    assert_equal doc.document_subject, 'Other:  Silly Stuff'
  end
end
