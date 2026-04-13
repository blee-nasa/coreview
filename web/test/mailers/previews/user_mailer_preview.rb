# Preview all emails at http://localhost:3000/rails/mailers/user_mailer_preview
#
# Requires at least one User to exist in the development database.
class UserMailerPreview < ActionMailer::Preview

  def registration_notification
    UserMailer.registration_notification(User.first)
  end

end
