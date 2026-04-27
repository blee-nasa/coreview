# frozen_string_literal: true

require 'rails_helper'

RSpec.describe ManagerMailer, type: :mailer do
  TEST_ENV = {
    'BRANCH_NAME_SHORT' => 'SUDD',
    'MAILER_BUG_REPORT_URL' => 'https://bugs.shinra.fake.com'
  }.freeze

  let(:docs) { [documents(:one)] }

  around do |example|
    original = TEST_ENV.keys.each_with_object({}) { |k, h| h[k] = ENV[k] }
    TEST_ENV.each { |k, v| ENV[k] = v }
    example.run
    original.each { |k, v| ENV[k] = v }
  end

  it 'subject includes CoReview and branch short name' do
    mail = ManagerMailer.assignment_reminder(docs)
    expect(mail.subject).to match('CoReview')
    expect(mail.subject).to match(TEST_ENV['BRANCH_NAME_SHORT'])
  end

  it 'body includes document title' do
    mail = ManagerMailer.assignment_reminder(docs)
    expect(mail.body.encoded).to match(documents(:one).title)
  end

  it 'body includes document subject name' do
    mail = ManagerMailer.assignment_reminder(docs)
    expect(mail.body.encoded).to match(documents(:one).subject.name)
  end

  it 'body includes submitting user name' do
    mail = ManagerMailer.assignment_reminder(docs)
    expect(mail.body.encoded).to match(documents(:one).user.name)
  end

  it 'body includes the mailer footer' do
    mail = ManagerMailer.assignment_reminder(docs)
    expect(mail.body.encoded).to match(TEST_ENV['MAILER_BUG_REPORT_URL'])
  end
end
