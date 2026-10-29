Rails.application.config.to_prepare do
  Rails::MailersController.prepend_view_path Rails.root.join('app/views/mailer_previews')
end
