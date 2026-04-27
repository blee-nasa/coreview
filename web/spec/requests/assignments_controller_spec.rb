# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Assignments', type: :request do
  describe 'POST /assignments without initial reviewer' do
    it 'returns committee review phase' do
      users(:two).add_role :corr_author, documents(:two)
      sign_in users(:branch_final)

      post '/assignments/', params: {
        assignment: {
          doc_id: documents(:two).id,
          chair_id: users(:chair).id,
          branch_final_id: users(:branch_final).id,
        }
      }, as: :json

      expect(response).to have_http_status(:created)
      expect(response.parsed_body['reviewPhase']).to eq('committee')
    end
  end
end
