# Be sure to restart your server when you modify this file.

# Add new mime types for use in respond_to blocks:
# Mime::Type.register "text/richtext", :rtf
Mime::Type.register "application/pdf", :pdf

# Static files carry no charset otherwise, so the SPA's UTF-8 CSS (e.g. "·" separators) can decode as Latin-1.
Rack::Mime::MIME_TYPES.merge!(".css" => "text/css; charset=utf-8", ".js" => "text/javascript; charset=utf-8")
