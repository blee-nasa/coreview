namespace :admin do
  desc 'Bootstrap the first admin user from RESPONSIBLE_DEVELOPER_EMAIL and RESPONSIBLE_DEVELOPER_NAME env vars'
  task bootstrap: :environment do
    next if Rails.env.test?

    email = ENV['RESPONSIBLE_DEVELOPER_EMAIL'].presence
    name  = ENV['RESPONSIBLE_DEVELOPER_NAME'].presence

    abort 'ERROR: RESPONSIBLE_DEVELOPER_EMAIL is not set.' unless email
    abort 'ERROR: RESPONSIBLE_DEVELOPER_NAME is not set.'  unless name

    if User.exists?(admin: true)
      puts 'Admin user already exists - skipping creation.'
      next
    end

    password = SecureRandom.hex(12)

    User.create!(
      email:       email,
      name:        name,
      password:    password,
      phone:       'N/A',
      org:         'NASA',
      affiliation: 'NASA LaRC',
      admin:       true,
      mgmt:        true
    )

    puts "Admin user created: #{email}"
    puts "Temporary password: #{password}"
    puts 'Log in and change this password immediately.'
  end
end
