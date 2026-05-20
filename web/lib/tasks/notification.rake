# frozen_string_literal: true

namespace :notification do
  desc 'Send pending assignment reminder emails to branch managers and group leaders'
  task manager_email: :environment do
    puts Time.now.strftime("%d/%m/%Y %H:%M") + ' ... in manager_email'
    all_pending = Document.status_DS_SUBMITTED
    User.active.select(&:manages_documents?).each do |manager|
      docs = FetchManagedDocuments.new(all_pending, manager).call
      ManagerMailer.assignment_reminder(manager, docs).deliver_now unless docs.empty?
    end
  end
end

# https://deepcodingthought.com/trails/rails-bdd-tdd-course/campsites/creating-notification-email-system/guides/creating-rake-task-sending-notification-emails
# https://medium.com/swlh/automate-tasks-in-rails-using-the-whenever-gem-46f9708ab002
#
# whenever --update-crontab   OR    whenever --update-crontab --set environment='development'
# whenever --clear-crontab
# crontab -l
