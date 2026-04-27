require 'rails_helper'

RSpec.describe SimpleMailer, type: :mailer do
  it 'notify' do
    mail = SimpleMailer.notify
    expect(mail.subject).to eq('Notify')
    expect(mail.to).to eq(['to@example.org'])
    expect(mail.body.encoded).to match('Hi')
  end
end
