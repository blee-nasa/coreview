require 'rails_helper'

RSpec.describe 'Mailer footer', type: :mailer do
  TEST_ENV = {
    'BRANCH_NAME' => 'Shinra Urban Development Division',
    'BRANCH_NAME_SHORT' => 'SUDD',
    'RESPONSIBLE_DEVELOPER_EMAIL' => 'reeve.tuesti@shinra.fake.com',
    'MAILER_BUG_REPORT_URL' => 'https://bugs.shinra.fake.com',
    'MAILER_CONTRIBUTE_URL' => 'https://contribute.shinra.fake.com'
  }.freeze

  let(:user) { User.new(name: 'Cait Sith', email: 'cait.sith@shinra.fake.com') }

  around do |example|
    original = TEST_ENV.keys.each_with_object({}) { |k, h| h[k] = ENV[k] }
    TEST_ENV.each { |k, v| ENV[k] = v }
    example.run
    original.each { |k, v| ENV[k] = v }
  end

  it 'includes bug report link' do
    mail = UserMailer.registration_notification(user)
    expect(mail.body.encoded).to match(TEST_ENV['MAILER_BUG_REPORT_URL'])
  end

  it 'includes contribute link' do
    mail = UserMailer.registration_notification(user)
    expect(mail.body.encoded).to match(TEST_ENV['MAILER_CONTRIBUTE_URL'])
  end

  it 'includes user email' do
    mail = UserMailer.registration_notification(user)
    expect(mail.body.encoded).to match(user.email)
  end

  it 'includes app root url' do
    mail = UserMailer.registration_notification(user)
    expected_url = Rails.application.routes.url_helpers.root_url(
      host: Rails.application.config.action_mailer.default_url_options[:host]
    )
    expect(mail.body.encoded).to match(expected_url)
  end
end
