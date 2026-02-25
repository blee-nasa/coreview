# frozen_string_literal: true

# Sends notification to user when account is created
class UserMailer < ApplicationMailer
  def registration_notification(user)
    mail(to: user.email, cc: 'jan.l.spangler@nasa.gov',
         subject: 'Welcome: new account created on ddtr_review site')
  end
end
