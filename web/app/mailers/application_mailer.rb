class ApplicationMailer < ActionMailer::Base
  default from: ENV.fetch('MAILER_FROM_ADDRESS', 'no-reply@coreview.datalab.larc.nasa.gov')
  layout 'mailer'

  def branded_subject(description)
    "CoReview #{ENV['BRANCH_NAME_SHORT']} - #{description}"
  end
end
