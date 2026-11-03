class ApplicationMailer < ActionMailer::Base
  helper ApplicationHelper

  default from: ENV.fetch('MAILER_FROM_ADDRESS', 'no-reply@coreview.datalab.larc.nasa.gov')
  layout 'mailer'

  before_action :attach_nasa_logo

  def branded_subject(description)
    "CoReview #{ENV['BRANCH_NAME_SHORT']} - #{description}"
  end

  private

  def attach_nasa_logo
    attachments.inline['nasa_foot_nasa1.gif'] = File.binread(
      Rails.root.join('app/assets/images/nasa_foot_nasa1.gif')
    )
  end
end
