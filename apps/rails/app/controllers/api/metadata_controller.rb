# frozen_string_literal: true

module Api
  class MetadataController < ActionController::API
    def show
      render json: {
        branchName: ENV.fetch('BRANCH_NAME', 'No Branch Name Provided'),
        branchNameShort: ENV.fetch('BRANCH_NAME_SHORT', 'NO_BRANCH'),
        responsibleOfficial: ENV.fetch('RESPONSIBLE_OFFICIAL_NAME', 'Not provided')
      }
    end
  end
end
