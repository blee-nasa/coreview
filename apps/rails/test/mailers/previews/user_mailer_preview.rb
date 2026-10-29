# Preview all emails at http://localhost:3000/rails/mailers/user_mailer
class UserMailerPreview < ActionMailer::Preview

  def registration_notification
    UserMailer.registration_notification(Midgar.yuffie)
  end

end
