# frozen_string_literal: true

require 'test_helper'

class SubmitDocumentTest < ActiveSupport::TestCase
  test 'AUTHOR SHOULD BE ABLE TO SUBMIT VALIDATED DOCUMENT' do
    doc = documents(:new_submission)
    assert SubmitDocument.new(doc, doc.user).call
    assert doc.status_DS_SUBMITTED?, 'status not updated for newly submitted document'
    assert_equal doc.attached_files.first.label, 'Original submission',
                 'label not created for attached file of the newly submitted document'
    assert doc.user.has_role?(:corr_author, doc), 'author not assigned role as corr_author'
  end

  test 'AUTHOR SHOULD BE ABLE TO SUBMIT INVALID DOCUMENT' do
    doc = Document.new
    doc.user = users(:author)
    assert_not SubmitDocument.new(doc, doc.user).call
    assert_not doc.status_DS_SUBMITTED?, 'status updated for newly invalid document'
    assert_not doc.user.has_role?(:corr_author, doc), 'invalid document should not have corr_author'
  end
end
