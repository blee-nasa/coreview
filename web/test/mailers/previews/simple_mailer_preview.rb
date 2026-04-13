# Preview all emails at http://localhost:3000/rails/mailers/simple_mailer
class SimpleMailerPreview < ActionMailer::Preview

  # Preview this email at http://localhost:3000/rails/mailers/simple_mailer/notify
  def notify
    SimpleMailer.notify
  end

end
