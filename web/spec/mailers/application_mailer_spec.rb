require 'rails_helper'

RSpec.describe ApplicationMailer, type: :mailer do
  it 'default from address is set' do
    mail = SimpleMailer.notify
    expect(mail.from).to eq([ENV.fetch('MAILER_FROM_ADDRESS', 'no-reply@coreview.datalab.larc.nasa.gov')])
  end

  it 'branded_subject prefixes description with CoReview and branch short name' do
    original = ENV['BRANCH_NAME_SHORT']
    ENV['BRANCH_NAME_SHORT'] = 'SUDD'
    expect(ApplicationMailer.new.branded_subject('Test Description')).to eq('CoReview SUDD - Test Description')
  ensure
    ENV['BRANCH_NAME_SHORT'] = original
  end
end
