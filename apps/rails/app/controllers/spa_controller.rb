# frozen_string_literal: true

class SpaController < ApplicationController
  layout false

  def index
    bundle = Rails.public_path.join('spa', 'spa.js')
    @spa_version = File.mtime(bundle).to_i if File.exist?(bundle)
  end
end
