require 'rails_helper'

xfeature 'Changelog page' do

  scenario 'visit the changelog page' do
    visit '/changelog'
    expect(page).to have_selector 'h1 strong', text: 'CoReview Changelog'
  end

end