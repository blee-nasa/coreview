# This file should contain all the record creation needed to seed the database with its default values.
# The data can then be loaded with the rake db:seed (or created alongside the db with db:setup).

# ---------------------------------------------------------------------------
# Users
# ---------------------------------------------------------------------------
admin = User.find_or_create_by!(email: 'admin@test.dev') do |u|
  u.name        = 'Administrator'
  u.password    = 'testpass'
  u.phone       = '555-555-5555'
  u.org         = 'NASA'
  u.affiliation = 'Developers'
  u.admin       = true
  u.mgmt        = true
end

author = User.find_or_create_by!(email: 'test@test.dev') do |u|
  u.name        = 'Cloud Strife'
  u.password    = 'testpass'
  u.phone       = '555-555-5555'
  u.org         = 'Sector 7'
  u.affiliation = 'AVALANCHE'
end

manager = User.find_or_create_by!(email: 'manager@test.dev') do |u|
  u.name        = 'Barret Wallace'
  u.password    = 'testpass'
  u.phone       = '555-555-5555'
  u.org         = 'Sector 7'
  u.affiliation = 'AVALANCHE'
  u.mgmt        = true
end

reviewer = User.find_or_create_by!(email: 'reviewer@test.dev') do |u|
  u.name        = 'Tifa Lockhart'
  u.password    = 'testpass'
  u.phone       = '555-555-5555'
  u.org         = 'Sector 7'
  u.affiliation = 'AVALANCHE'
end

# ---------------------------------------------------------------------------
# Subjects
# ---------------------------------------------------------------------------
composites  = Subject.find_or_create_by!(name: 'Composite_Materials')
metals      = Subject.find_or_create_by!(name: 'Metallic_Materials')
radiation   = Subject.find_or_create_by!(name: 'Space_Radiation')
general     = Subject.find_or_create_by!(name: 'General_Engineering')
Subject.find_or_create_by!(name: 'Other')

# ---------------------------------------------------------------------------
# Documents
# ---------------------------------------------------------------------------
[
  { title: 'Mako Reactor Structural Integrity Under Sustained Load',   subject: composites, category: :TM,            date_due: 1.year.from_now },
  { title: 'Materia Compatibility in High-Radiation Environments',     subject: radiation,  category: :Journal_article, date_due: 1.year.from_now },
  { title: 'Buster Sword Alloy Fatigue Analysis',                      subject: metals,     category: :TP,            date_due: 1.year.from_now },
  { title: 'Highwind Airframe Vibration at Cruise Altitude',           subject: composites, category: :Conf_paper,    date_due: 1.year.from_now, conference_name: 'Highwind Symposium', date_conference: 6.months.from_now },
  { title: 'Shinra Power Grid Load Balancing Study',                   subject: general,    category: :TM,            date_due: 1.year.from_now },
].each do |attrs|
  doc = Document.find_or_initialize_by(title: attrs[:title])
  next unless doc.new_record?

  doc.assign_attributes(
    subject:    attrs[:subject],
    category:   attrs[:category],
    status:     :DS_SUBMITTED,
    user:       author,
    date_due:   attrs[:date_due],
    conference_name:   attrs[:conference_name],
    date_conference:   attrs[:date_conference]
  )
  doc.authors.build(name: author.name, affiliation: author.affiliation, email: author.email)
  doc.attached_files.build(label: 'Draft', submitted_by_author: true)
  doc.save!(validate: false)
  author.add_role(:corr_author, doc)
end

# ---------------------------------------------------------------------------
# Reviewer assignments (on the first document, for mailer previews)
# ---------------------------------------------------------------------------
preview_doc = Document.find_by(title: 'Mako Reactor Structural Integrity Under Sustained Load')
if preview_doc && !preview_doc.roles.any?
  reviewer.add_role(:branch_first, preview_doc)
  reviewer.add_role(:branch_final, preview_doc)
  manager.add_role(:chair_reviewer, preview_doc)
end
