# Preview all emails at http://localhost:3000/rails/mailers/devise_mailer
class DeviseMailerPreview < ActionMailer::Preview

  def invitation_instructions
    Devise::Mailer.invitation_instructions(Midgar.vincent, 'sleeping-for-thirty-years')
  end

  def reset_password_instructions
    Devise::Mailer.reset_password_instructions(Midgar.vincent, 'coffin-key')
  end

end
