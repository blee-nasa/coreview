prefix = Rails.application.config.relative_url_root.to_s.tr('/', '_')

Rails.application.config.session_store :cookie_store, key: "_coreview#{prefix}_session"
