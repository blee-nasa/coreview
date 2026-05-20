# frozen_string_literal: true

require 'test_helper'
require 'rake'

class AdminTaskTest < ActiveSupport::TestCase
  setup do
    Rails.application.load_tasks
    Rake::Task['admin:bootstrap'].reenable
  end

  teardown do
    ENV.delete('RESPONSIBLE_DEVELOPER_EMAIL')
    ENV.delete('RESPONSIBLE_DEVELOPER_NAME')
  end

  test 'creates an admin user and prints a generated password' do
    ENV['RESPONSIBLE_DEVELOPER_EMAIL'] = 'dev@example.nasa.gov'
    ENV['RESPONSIBLE_DEVELOPER_NAME']  = 'Dev User'

    assert_difference 'User.where(admin: true).count', 1 do
      assert_output(/Temporary password: \S+/) { Rake::Task['admin:bootstrap'].invoke }
    end

    user = User.find_by(email: 'dev@example.nasa.gov')
    assert user.admin
    assert user.mgmt
  end

  test 'aborts with a message if RESPONSIBLE_DEVELOPER_EMAIL is not set' do
    ENV.delete('RESPONSIBLE_DEVELOPER_EMAIL')
    ENV['RESPONSIBLE_DEVELOPER_NAME'] = 'Dev User'

    capture_io { assert_raises(SystemExit) { Rake::Task['admin:bootstrap'].invoke } }
  end

  test 'aborts with a message if RESPONSIBLE_DEVELOPER_NAME is not set' do
    ENV['RESPONSIBLE_DEVELOPER_EMAIL'] = 'dev@example.nasa.gov'
    ENV.delete('RESPONSIBLE_DEVELOPER_NAME')

    capture_io { assert_raises(SystemExit) { Rake::Task['admin:bootstrap'].invoke } }
  end

  test 'skips creation if an admin user already exists' do
    ENV['RESPONSIBLE_DEVELOPER_EMAIL'] = 'dev@example.nasa.gov'
    ENV['RESPONSIBLE_DEVELOPER_NAME']  = 'Dev User'

    # Create a pre-existing admin via the task
    capture_io { Rake::Task['admin:bootstrap'].invoke }
    Rake::Task['admin:bootstrap'].reenable

    # Second invocation should not create another admin
    assert_no_difference 'User.where(admin: true).count' do
      assert_output(/already exists/) { Rake::Task['admin:bootstrap'].invoke }
    end
  end
end
