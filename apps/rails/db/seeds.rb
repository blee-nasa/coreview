# This file should contain all the record creation needed to seed the database with its default values.
# The data can then be loaded with the rake db:seed (or created alongside the db with db:setup).

# ---------------------------------------------------------------------------
# Subjects (all environments)
# ---------------------------------------------------------------------------
composites  = Subject.find_or_create_by!(name: 'Composite_Materials')
metals      = Subject.find_or_create_by!(name: 'Metallic_Materials')
radiation   = Subject.find_or_create_by!(name: 'Space_Radiation')
general     = Subject.find_or_create_by!(name: 'General_Engineering')
Subject.find_or_create_by!(name: 'Other')

# ---------------------------------------------------------------------------
# Development-only fixtures
# ---------------------------------------------------------------------------
if Rails.env.development?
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

  aerith, cid, yuffie = [
    { name: 'Aerith Gainsborough', email: 'aerith@test.dev', org: 'Sector 5', affiliation: 'Life Sciences' },
    { name: 'Cid Highwind', email: 'cid@test.dev', org: 'Rocket Town', affiliation: 'Flight Research' },
    { name: 'Yuffie Kisaragi', email: 'yuffie@test.dev', org: 'Wutai', affiliation: 'Materials Research' }
  ].map do |attributes|
    User.find_or_create_by!(email: attributes[:email]) do |user|
      user.assign_attributes(attributes.merge(password: 'testpass', phone: '555-555-5555'))
    end
  end

  User.find_or_create_by!(email: 'genesis@test.dev') do |u|
    u.name        = 'Genesis Rhapsodos'
    u.password    = 'testpass'
    u.phone       = '555-555-5555'
    u.org         = 'SOLDIER'
    u.affiliation = 'Shinra Military'
  end.update!(active: false)

  [
    { name: 'Composites Group', subject: composites, leaders: [yuffie] },
    { name: 'Metals Group', subject: metals, leaders: [cid, manager] },
    { name: 'Space Radiation Group', subject: radiation, leaders: [aerith] }
  ].each do |entry|
    group = Group.find_or_initialize_by(subject: entry[:subject])
    group.name = entry[:name]
    group.managers = entry[:leaders].map { |leader| group.managers.find_or_initialize_by(user: leader) }
    group.save!
  end

  documents = [
    {
      title: 'Mako Reactor Structural Integrity Under Sustained Load',
      subject: composites, category: :TM, user: author, authors: [author],
      historical_authors: [
        # Same name as the reviewer account, but a different email
        { name: 'Tifa Lockhart', email: 'tifa@seventhheaven.dev', affiliation: '7th Heaven', extension: '555-0107' }
      ],
      status: :DS_SUBMITTED, events: [],
      reviewers: { branch_first: reviewer, chair_reviewer: manager, branch_final: admin }
    },
    {
      title: 'Materia Compatibility in High-Radiation Environments',
      subject: radiation, category: :Journal_article, user: reviewer, authors: [reviewer],
      status: :DS_REVIEWERS_ASSIGNED, events: [:sent_to_branch_1st],
      reviewers: { branch_first: manager, branch_final: admin }
    },
    {
      title: 'Buster Sword Alloy Fatigue Analysis',
      subject: metals, category: :TP, user: manager, authors: [manager, author],
      status: :DS_FIRST_BRANCH_REV_ENDED, events: %i[sent_to_branch_1st sent_to_committee],
      reviewers: { branch_first: reviewer, chair_reviewer: admin, branch_final: reviewer }
    },
    {
      title: 'Highwind Airframe Vibration at Cruise Altitude',
      subject: composites, category: :Conf_paper, user: author, authors: [author, reviewer],
      conference_name: 'Highwind Symposium', date_conference: 6.months.from_now,
      status: :DS_RETURNED_TO_AUTHOR, events: %i[sent_to_branch_1st branch_1st_returned_to_author],
      reviewers: { branch_first: manager, chair_reviewer: admin, branch_final: manager }
    },
    {
      title: 'Shinra Power Grid Load Balancing Study',
      subject: general, category: :TM, user: manager, authors: [manager],
      status: :DS_REVIEWERS_APPROVED,
      events: %i[sent_to_branch_1st sent_to_committee sent_to_branch_final],
      reviewers: { branch_first: reviewer, chair_reviewer: admin, branch_final: author }
    },
    {
      title: 'Tagged Revision Demo - Branch Approved',
      user: reviewer, authors: [reviewer, manager], tag: :branch_approved
    },
    {
      title: 'Tagged Revision Demo - STRIVES Approved',
      user: manager, authors: [manager], tag: :strives_approved
    },
    {
      title: 'Tagged Revision Demo - Submitted to Journal',
      user: author, authors: [author, reviewer], tag: :submitted_to_journal
    },
    {
      title: 'Tagged Revision Demo - Accepted by Journal',
      user: reviewer, authors: [reviewer], tag: :accepted_by_journal
    },
    {
      title: 'Plant-Based Radiation Shielding for Long-Duration Missions',
      subject: radiation, category: :Abstract, user: aerith, authors: [aerith, reviewer],
      status: :DS_SUBMITTED, events: [], due_in: 2.weeks,
      reviewers: { branch_first: manager, branch_final: admin }
    },
    {
      title: 'Highwind Propulsion Test Results at Reduced Atmospheric Pressure',
      subject: general, category: :CR, user: cid, authors: [cid],
      status: :DS_REVIEWERS_ASSIGNED, events: [:sent_to_committee], due_in: 1.month,
      reviewers: { chair_reviewer: manager, member_reviewer: aerith, branch_final: admin }
    },
    {
      title: 'Wutai Composite Laminates Under Repeated Impact',
      subject: composites, category: :Conf_poster, user: yuffie, authors: [yuffie, author],
      conference_name: 'Wutai Materials Forum', date_conference: 3.months.from_now,
      status: :DS_RETURNED_TO_AUTHOR, events: %i[sent_to_committee committee_returned_to_author],
      due_in: 3.weeks,
      reviewers: { chair_reviewer: reviewer, member_reviewer: cid, branch_final: manager }
    },
    {
      title: 'Closed-Loop Greenhouse Air Quality Measurements',
      subject: general, category: :TP, user: aerith, authors: [aerith, manager, yuffie],
      status: :DS_REVIEWERS_APPROVED,
      events: %i[sent_to_branch_1st sent_to_committee sent_to_branch_final], due_in: 6.weeks,
      reviewers: { branch_first: reviewer, chair_reviewer: cid, branch_final: admin }
    },
    {
      title: 'Reusable Launch Vehicle Inspection Training',
      subject: general, category: :Video, user: cid, authors: [cid, author],
      status: :DS_RETURNED_TO_AUTHOR,
      events: %i[sent_to_branch_1st sent_to_committee sent_to_branch_final branch_final_returned_to_author],
      due_in: 10.days,
      reviewers: { branch_first: reviewer, chair_reviewer: manager, branch_final: admin }
    },
    {
      title: 'Materia Sensor Calibration Reference Portal',
      subject: radiation, category: :Website, user: yuffie, authors: [yuffie],
      status: :DS_FIRST_BRANCH_REV_ENDED,
      events: %i[sent_to_branch_1st sent_to_branch_final], due_in: 2.months,
      reviewers: { branch_first: aerith, branch_final: manager }
    },
    {
      title: 'Spaceflight Botanical Research Handbook',
      subject: general, category: :Book, user: aerith, authors: [aerith, cid],
      tag: :strives_approved, due_in: 3.months, completed_days_ago: 21
    },
    {
      title: 'Rocket Town Cryogenic Tank Weld Characterization',
      subject: metals, category: :Journal_article, user: cid, authors: [cid, yuffie, manager],
      tag: :accepted_by_journal, due_in: 4.months, completed_days_ago: 60
    },
    {
      title: 'Deployable Antenna Materials for Deep-Space Probes',
      subject: metals, category: :SP, user: yuffie, authors: [yuffie, reviewer],
      status: :DS_REVIEWERS_ASSIGNED, events: [:sent_to_branch_1st], due_in: 5.weeks,
      reviewers: { branch_first: cid, chair_reviewer: aerith, branch_final: admin }
    }
  ]

  45.times do |index|
    contact = [author, reviewer, manager, aerith, cid, yuffie][index % 6]
    topic = [
      'Composite Panel Thermal Cycling',
      'Metallic Joint Fatigue Measurements',
      'Space Radiation Sensor Evaluation',
      'Flight Systems Reliability Assessment',
      'Deployable Structure Qualification'
    ][index % 5]
    documents << {
      title: format('%s - Archive Study %02d', topic, index + 1),
      subject: [composites, metals, radiation, general][index % 4],
      category: %i[TM TP Journal_article CR SP][index % 5],
      user: contact, authors: [contact, admin],
      tag: :strives_approved, completed_days_ago: 90 + index * 14
    }
  end

  Document.transaction do
    documents.each do |entry|
      doc = Document.find_or_initialize_by(title: entry[:title])
      event_types = entry[:events] || %i[sent_to_branch_1st sent_to_committee sent_to_branch_final final_review_ends]
      doc.assign_attributes(
        subject: entry[:subject] || composites,
        category: entry[:category] || :Journal_article,
        status: entry[:status] || :completed,
        user: entry[:user],
        date_due: (entry[:due_in] || 1.year).from_now,
        conference_name: entry[:conference_name],
        date_conference: entry[:date_conference],
        date_final_review_complete: entry[:tag] ? (entry[:completed_days_ago] || 7).days.ago.to_date : nil
      )
      doc.created_at ||= 90.days.ago
      doc.save!(validate: false)

      doc.authors.where(user_id: nil).or(
        doc.authors.where.not(user_id: entry[:authors].map(&:id))
      ).destroy_all
      entry[:authors].each do |contributor|
        doc.authors.find_or_initialize_by(user_id: contributor.id).update!(
          name: contributor.name, affiliation: contributor.affiliation, email: contributor.email
        )
      end
      (entry[:historical_authors] || []).each { |attributes| doc.authors.create!(attributes) }

      revision = doc.attached_files.find_or_initialize_by(version_tag: entry[:tag])
      revision.assign_attributes(label: entry[:tag] ? 'Approved revision' : 'Draft', submitted_by_author: true)
      revision.save!(validate: false)

      doc.events.where.not(e_type: event_types).destroy_all
      review_time = entry[:tag] ? doc.date_final_review_complete.to_time + 12.hours : Time.current
      event_types.each_with_index do |event_type, index|
        event = doc.events.find_or_initialize_by(e_type: event_type)
        event.time_stamp = review_time - (event_types.length - index).minutes
        event.save!
      end

      [admin, author, manager, reviewer, aerith, cid, yuffie].each do |user|
        %i[corr_author branch_first chair_reviewer member_reviewer branch_final].each do |role|
          user.remove_role(role, doc)
        end
      end
      entry[:user].add_role(:corr_author, doc)
      assignments = entry[:reviewers] || { branch_first: admin, chair_reviewer: admin, branch_final: admin }
      assignments.each { |role, user| user.add_role(role, doc) }
    end
  end
end
