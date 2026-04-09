# frozen_string_literal: true

# Sends notification to user when account is created
class UserMailer < ApplicationMailer
  def registration_notification(user)
    mail(
      to: user.email,
      cc: ENV['RESPONSIBLE_DEVELOPER_EMAIL'],
      subject: 'Welcome: new account created on CoReview website'
    )
  end
end
