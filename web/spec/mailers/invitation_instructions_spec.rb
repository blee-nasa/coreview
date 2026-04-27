require 'rails_helper'

RSpec.describe Devise::Mailer, type: :mailer do
  describe 'invitation_instructions' do
    let(:token) { 'abc123invitetoken' }
    let(:user) { User.new(name: 'Reeve Tuesti', email: 'reeve.tuesti@shinra.fake.com') }

    it 'html body contains a clickable anchor tag for the invitation link' do
      mail = Devise::Mailer.invitation_instructions(user, token)
      html = mail.html_part.body.decoded
      expect(html).to match(%r{<a\s[^>]*href="[^"]*#{Regexp.escape(token)}[^"]*"})
    end
  end
end
