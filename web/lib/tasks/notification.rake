# frozen_string_literal: true

namespace :notification do
  desc 'TODO'
  task manager_email: :environment do
    puts Time.now.strftime("%d/%m/%Y %H:%M") + ' ... in manager_email'
    # create array of documents which hsve not been assigned reviewers
    pending_assignment = Document.status_DS_SUBMITTED
    ManagerMailer.assignment_reminder(pending_assignment).deliver_now unless pending_assignment.empty?
  end
end

# https://deepcodingthought.com/trails/rails-bdd-tdd-course/campsites/creating-notification-email-system/guides/creating-rake-task-sending-notification-emails
# https://medium.com/swlh/automate-tasks-in-rails-using-the-whenever-gem-46f9708ab002
#
# whenever --update-crontab   OR    whenever --update-crontab --set environment='development'
# whenever --clear-crontab
# crontab -l
