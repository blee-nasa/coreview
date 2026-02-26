# This file should contain all the record creation needed to seed the database with its default values.
# The data can then be loaded with the rake db:seed (or created alongside the db with db:setup).
#
# Examples:
#
#   cities = City.create([{ name: 'Chicago' }, { name: 'Copenhagen' }])
#   Mayor.create(name: 'Emanuel', city: cities.first)

User.create([
  # Admin
  { :name => "Administrator (admin)", :email => "admin@test.dev", :password => "testpass", :phone => "555-555-5555", :org => "NASA", :affiliation => "Developers", :admin => true, :mgmt => true },
  
  # Test users in test org 1 and test affiliation 1
  { :name => "Test User 1", :email => "test@test.dev", :password => "testpass", :phone => "555-555-5555", :org => "test org 1", :affiliation => "test affiliation 1" },
  { :name => "Test User 2", :email => "test2@test.dev", :password => "testpass", :phone => "555-555-5555", :org => "test org 1", :affiliation => "test affiliation 1" },
  
  #Test users in test org 2 and test affiliation 2
  { :name => "Test User 3", :email => "test3@test.dev", :password => "testpass", :phone => "555-555-5555", :org => "test org 2", :affiliation => "test affiliation 2" },
  { :name => "Test User 4", :email => "test4@test.dev", :password => "testpass", :phone => "555-555-5555", :org => "test org 2", :affiliation => "test affiliation 2" },
  
  # Test managers
  { :name => "Test Manager 1", :email => "manager@test.dev", :password => "testpass", :phone => "555-555-5555", :org => "test org 1", :affiliation => "test affiliation 1", :mgmt => true },
  { :name => "Test Manager 2", :email => "manager2@test.dev", :password => "testpass", :phone => "555-555-5555", :org => "test org 2", :affiliation => "test affiliation 2", :mgmt => true },
])

Subject.create([
  { :name => "Composite_Materials" },
  { :name => "Other" },
])
