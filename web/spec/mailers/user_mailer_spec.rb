require 'rails_helper'

RSpec.describe UserMailer, type: :mailer do
  TEST_ENV = {
    'BRANCH_NAME' => 'Shinra Urban Development Division',
    'BRANCH_NAME_SHORT' => 'SUDD',
    'RESPONSIBLE_DEVELOPER_NAME' => 'Reeve Tuesti',
    'RESPONSIBLE_DEVELOPER_EMAIL' => 'reeve.tuesti@shinra.fake.com'
  }.freeze

  let(:user) { User.new(name: 'Cait Sith', email: 'cait.sith@shinra.fake.com') }

  around do |example|
    original = TEST_ENV.keys.each_with_object({}) { |k, h| h[k] = ENV[k] }
    TEST_ENV.each { |k, v| ENV[k] = v }
    example.run
    original.each { |k, v| ENV[k] = v }
  end

  it 'registration_notification body includes CoReview and branch name' do
    mail = UserMailer.registration_notification(user)
    expect(mail.body.encoded).to match('CoReview')
    expect(mail.body.encoded).to match(TEST_ENV['BRANCH_NAME'])
  end

  it 'registration_notification subject includes branch short name' do
    mail = UserMailer.registration_notification(user)
    expect(mail.subject).to match(TEST_ENV['BRANCH_NAME_SHORT'])
  end

  it "registration_notification body includes the user's name" do
    mail = UserMailer.registration_notification(user)
    expect(mail.body.encoded).to match(user.name)
  end

  it 'registration_notification ccs the responsible developer' do
    mail = UserMailer.registration_notification(user)
    expect(mail.cc).to include(TEST_ENV['RESPONSIBLE_DEVELOPER_EMAIL'])
  end

  it 'registration_notification generates a plain text part' do
    mail = UserMailer.registration_notification(user)
    mail.deliver_now
    expect(mail.text_part).not_to be_nil
    expect(mail.text_part.body.decoded).to match(user.name)
    expect(mail.text_part.body.decoded).to match('CoReview')
  end
end
