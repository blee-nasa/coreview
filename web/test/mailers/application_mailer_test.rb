require "test_helper"

class ApplicationMailerTest < ActionMailer::TestCase
  test "default from address is set" do
    mail = SimpleMailer.notify
    assert_equal [ENV.fetch('MAILER_FROM_ADDRESS', 'no-reply@coreview.datalab.larc.nasa.gov')], mail.from
  end

  test "branded_subject prefixes description with CoReview and branch short name" do
    original = ENV['BRANCH_NAME_SHORT']
    ENV['BRANCH_NAME_SHORT'] = 'SUDD'
    assert_equal 'CoReview SUDD - Test Description', ApplicationMailer.new.branded_subject('Test Description')
  ensure
    ENV['BRANCH_NAME_SHORT'] = original
  end

end
