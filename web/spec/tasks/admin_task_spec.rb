# frozen_string_literal: true

require 'rails_helper'
require 'rake'

RSpec.describe 'admin:bootstrap rake task' do
  before do
    Rails.application.load_tasks
    Rake::Task['admin:bootstrap'].reenable
  end

  after do
    ENV.delete('RESPONSIBLE_DEVELOPER_EMAIL')
    ENV.delete('RESPONSIBLE_DEVELOPER_NAME')
  end

  it 'creates an admin user and prints a generated password' do
    ENV['RESPONSIBLE_DEVELOPER_EMAIL'] = 'dev@example.nasa.gov'
    ENV['RESPONSIBLE_DEVELOPER_NAME']  = 'Dev User'

    expect { Rake::Task['admin:bootstrap'].invoke }
      .to change { User.where(admin: true).count }.by(1)
      .and output(/Temporary password: \S+/).to_stdout

    user = User.find_by(email: 'dev@example.nasa.gov')
    expect(user.admin).to be_truthy
    expect(user.mgmt).to be_truthy
  end

  it 'aborts with a message if RESPONSIBLE_DEVELOPER_EMAIL is not set' do
    ENV.delete('RESPONSIBLE_DEVELOPER_EMAIL')
    ENV['RESPONSIBLE_DEVELOPER_NAME'] = 'Dev User'

    expect { Rake::Task['admin:bootstrap'].invoke }.to raise_error(SystemExit)
  end

  it 'aborts with a message if RESPONSIBLE_DEVELOPER_NAME is not set' do
    ENV['RESPONSIBLE_DEVELOPER_EMAIL'] = 'dev@example.nasa.gov'
    ENV.delete('RESPONSIBLE_DEVELOPER_NAME')

    expect { Rake::Task['admin:bootstrap'].invoke }.to raise_error(SystemExit)
  end

  it 'skips creation if an admin user already exists' do
    ENV['RESPONSIBLE_DEVELOPER_EMAIL'] = 'dev@example.nasa.gov'
    ENV['RESPONSIBLE_DEVELOPER_NAME']  = 'Dev User'

    Rake::Task['admin:bootstrap'].invoke
    Rake::Task['admin:bootstrap'].reenable

    expect { Rake::Task['admin:bootstrap'].invoke }
      .not_to change { User.where(admin: true).count }
    expect { Rake::Task['admin:bootstrap'].invoke }
      .to output(/already exists/).to_stdout
  end
end
