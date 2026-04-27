# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Changelog', type: :request do
  describe 'GET /changelog' do
    it 'renders ChangelogView component' do
      get '/changelog'
      expect(response.body).to include('data-react-class="ChangelogView"')
    end
  end
end
