require "test_helper"

class SimpleMailerTest < ActionMailer::TestCase
  test "notify" do
    mail = SimpleMailer.notify
    assert_equal "Notify", mail.subject
    assert_equal ["to@example.org"], mail.to
    assert_match "Hi", mail.body.encoded
  end

end
