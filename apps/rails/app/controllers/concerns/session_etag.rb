# frozen_string_literal: true

module SessionEtag
  extend ActiveSupport::Concern

  private

  # Cached responses embed a csrfToken, so their ETags must change when the session's token does.
  def session_etag
    Digest::SHA256.hexdigest(real_csrf_token(session))
  end
end
