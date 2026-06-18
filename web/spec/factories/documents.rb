FactoryBot.define do
  factory :document do
    title { "MyString" }
    wbs { "MyString" }
    subject { "MyString" }
    document_type { 1 }
    conference_name { "MyString" }
    conference_location { "MyString" }
    conference_date { Date.new(2019, 1, 11) }
    presenter { "MyString" }
    availability { "MyString" }
    status { "draft" }
    date_due { Date.new(2019, 1, 11) }
    date_submitted { Date.new(2019, 1, 11) }
    notes { "notes" }
  end
end
