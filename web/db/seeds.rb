# This file should contain all the record creation needed to seed the database with its default values.
# The data can then be loaded with the rake db:seed (or created alongside the db with db:setup).
#
# Examples:
#
#   cities = City.create([{ name: 'Chicago' }, { name: 'Copenhagen' }])
#   Mayor.create(name: 'Emanuel', city: cities.first)

User.create([
  { :name => "Administrator (admin)", :email => "admin@test.dev", :password => "adminpass", :phone => "555-555-5555", :org => "NASA", :affiliation => "Developers", :admin => true },
  { :name => "Test User", :email => "test@test.dev", :password => "testpass", :phone => "555-555-5555", :org => "test org", :affiliation => "test affiliation" },
  { :name => "Test User 2", :email => "test2@test.dev", :password => "testpass", :phone => "555-555-5555", :org => "test org", :affiliation => "test affiliation" },

])

Subject.create([
  { :name => "Composite_Materials" },
  { :name => "Other" },
])
