# Preview all emails at http://localhost:3000/rails/mailers/devise_mailer_preview
#
# Requires at least one User to exist in the development database.
class DeviseMailerPreview < ActionMailer::Preview

  def invitation_instructions
    Devise::Mailer.invitation_instructions(User.first, "fake_invitation_token")
  end

end
