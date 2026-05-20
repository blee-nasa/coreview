# frozen_string_literal: true

require 'test_helper'

class ManagerMailerTest < ActionMailer::TestCase
  TEST_ENV = {
    "BRANCH_NAME_SHORT" => "SUDD",
    "MAILER_BUG_REPORT_URL" => "https://bugs.shinra.fake.com"
  }.freeze

  setup do
    @manager = users(:branch_final)
    @docs = [documents(:one)]
    @original_env = TEST_ENV.keys.each_with_object({}) { |k, h| h[k] = ENV[k] }
    TEST_ENV.each { |k, v| ENV[k] = v }
  end

  teardown do
    @original_env.each { |k, v| ENV[k] = v }
  end

  test "to field is the manager's email" do
    mail = ManagerMailer.assignment_reminder(@manager, @docs)
    assert_equal [@manager.email], mail.to
  end

  test "subject includes CoReview and branch short name" do
    mail = ManagerMailer.assignment_reminder(@manager, @docs)
    assert_match "CoReview", mail.subject
    assert_match TEST_ENV["BRANCH_NAME_SHORT"], mail.subject
  end

  test "body includes document title" do
    mail = ManagerMailer.assignment_reminder(@manager, @docs)
    assert_match documents(:one).title, mail.body.encoded
  end

  test "body includes document subject name" do
    mail = ManagerMailer.assignment_reminder(@manager, @docs)
    assert_match documents(:one).subject.name, mail.body.encoded
  end

  test "body includes submitting user name" do
    mail = ManagerMailer.assignment_reminder(@manager, @docs)
    assert_match documents(:one).user.name, mail.body.encoded
  end

  test "body includes the mailer footer" do
    mail = ManagerMailer.assignment_reminder(@manager, @docs)
    assert_match TEST_ENV["MAILER_BUG_REPORT_URL"], mail.body.encoded
  end
end
