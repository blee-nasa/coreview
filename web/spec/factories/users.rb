FactoryBot.define do
  factory :user do
    sequence(:name)  { |n| "Test User #{n}" }
    sequence(:email) { |n| "user#{n}@example.com" }
    password { 'password123' }
    phone { '555-0100' }
    org { 'Test Org' }
    affiliation { 'NASA' }
  end
end
