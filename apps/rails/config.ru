# This file is used by Rack-based servers to start the application.

require_relative 'config/environment'

# Docker serves the app under URL_PREFIX
map(ENV['URL_PREFIX'].to_s.chomp('/').presence || '/') do
  run Rails.application
end
