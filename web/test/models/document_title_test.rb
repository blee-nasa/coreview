require 'test_helper'

class DocumentTitleTest < ActiveSupport::TestCase
  test "title longer than 500 characters is invalid" do
    doc = Document.new(title: "x" * 501)
    doc.valid?
    assert_includes doc.errors[:title], "is too long (maximum is 500 characters)"
  end

  test "title of 500 characters is valid for length" do
    doc = Document.new(title: "x" * 500)
    doc.valid?
    assert_empty doc.errors[:title].select { |e| e.include?("too long") }
  end

  test "title with non-printable characters is sanitized" do
    doc = Document.new(title: "Hello\x00World\x01Test")
    doc.valid?
    assert_equal "HelloWorldTest", doc.title
  end

  test "title with excessive whitespace is normalized" do
    doc = Document.new(title: "  Hello   World  ")
    doc.valid?
    assert_equal "Hello World", doc.title
  end
end
