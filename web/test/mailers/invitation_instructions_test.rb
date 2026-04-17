require "test_helper"

class InvitationInstructionsTest < ActionMailer::TestCase
  setup do
    @token = "abc123invitetoken"
    @user = User.new(name: "Reeve Tuesti", email: "reeve.tuesti@shinra.fake.com")
  end

  test "html body contains a clickable anchor tag for the invitation link" do
    mail = Devise::Mailer.invitation_instructions(@user, @token)
    html = mail.html_part.body.decoded
    assert_match %r{<a\s[^>]*href="[^"]*#{Regexp.escape(@token)}[^"]*"}, html
  end
end
