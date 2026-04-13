require "test_helper"

class MailerFooterTest < ActionMailer::TestCase
  TEST_ENV = {
    "BRANCH_NAME" => "Shinra Urban Development Division",
    "BRANCH_NAME_SHORT" => "SUDD",
    "RESPONSIBLE_DEVELOPER_EMAIL" => "reeve.tuesti@shinra.fake.com",
    "MAILER_BUG_REPORT_URL" => "https://bugs.shinra.fake.com",
    "MAILER_CONTRIBUTE_URL" => "https://contribute.shinra.fake.com"
  }.freeze

  setup do
    @user = User.new(name: "Cait Sith", email: "cait.sith@shinra.fake.com")
    @original_env = TEST_ENV.keys.each_with_object({}) { |k, h| h[k] = ENV[k] }
    TEST_ENV.each { |k, v| ENV[k] = v }
  end

  teardown do
    @original_env.each { |k, v| ENV[k] = v }
  end

  test "footer includes bug report link" do
    mail = UserMailer.registration_notification(@user)
    assert_match TEST_ENV["MAILER_BUG_REPORT_URL"], mail.body.encoded
  end

  test "footer includes contribute link" do
    mail = UserMailer.registration_notification(@user)
    assert_match TEST_ENV["MAILER_CONTRIBUTE_URL"], mail.body.encoded
  end

  test "footer includes user email" do
    mail = UserMailer.registration_notification(@user)
    assert_match @user.email, mail.body.encoded
  end

  test "footer includes app root url" do
    mail = UserMailer.registration_notification(@user)
    expected_url = Rails.application.routes.url_helpers.root_url(
      host: Rails.application.config.action_mailer.default_url_options[:host]
    )
    assert_match expected_url, mail.body.encoded
  end
end
