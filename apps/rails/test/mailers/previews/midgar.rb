# In-memory stand-ins for mailer previews; nothing here is read from or saved to the database.
module Midgar
  Role = Struct.new(:name, :users)
  Event = Struct.new(:e_type)
  Attachment = Struct.new(:my_content, :my_notes)

  module NoFile
    def self.attached? = false
  end

  module_function

  def user(name, email) = User.new(name: name, email: email)

  def cloud = user('Cloud Strife', 'ex.soldier.first.class@avalanche.example')
  def tifa = user('Tifa Lockhart', 'tifa@seventh-heaven.example')
  def barret = user('Barret Wallace', 'barret@avalanche.example')
  def red_xiii = user('Red XIII', 'nanaki@cosmo-canyon.example')
  def cait_sith = user('Cait Sith', 'definitely.not.a.spy@gold-saucer.example')
  def rufus = user('Rufus Shinra', 'rufus@shinra.example')
  def reeve = user('Reeve Tuesti', 'reeve@shinra.example')
  def heidegger = user('Heidegger', 'gyahahaha@shinra.example')
  def scarlet = user('Scarlet', 'kyahaha@shinra.example')
  def yuffie = user('Yuffie Kisaragi', 'not.stealing.your.materia@wutai.example')
  def vincent = user('Vincent Valentine', 'woke.up.in.a.coffin@nibelheim.example')

  def group_leaders = [reeve]
  def branch_mgmt = [heidegger, scarlet]

  # stage is the latest review event: :submitted, :first, :committee, or :final.
  def document(subject: 'Composite_Materials', stage: :first, **attrs)
    doc = Document.new(
      id: 7,
      title: 'Mako Reactor No. 1: A Post-Incident Structural Assessment',
      category: 'Conf_paper',
      status: stage == :submitted ? 'DS_SUBMITTED' : 'DS_REVIEWERS_ASSIGNED',
      wbs: '777.07.07',
      conference_name: 'Gold Saucer Symposium on Applied Chocobo Dynamics',
      conference_location: 'Gold Saucer, Corel Region',
      date_conference: Date.today + 60,
      date_due: Date.today + 14,
      presenter: 'Cloud Strife',
      availability: 'Unlimited',
      notes: "Barret insists the reactor \"had it comin'.\" Reviewers may disregard section 4.",
      user: cloud,
      subject: Subject.new(name: subject),
      **attrs
    )
    roles = review_roles
    events = stage_events(stage).map { |e| Event.new(e) }
    files = [Attachment.new(NoFile, NoFile)]
    doc.define_singleton_method(:roles) { roles }
    doc.define_singleton_method(:events) { events }
    doc.define_singleton_method(:attached_files) { files }
    doc.define_singleton_method(:to_param) { id.to_s }
    doc
  end

  def radiation_document(**attrs)
    document(
      subject: 'Space_Radiation',
      title: 'Effects of Prolonged Jenova Cell Exposure on Crew Hair Volume',
      **attrs
    )
  end

  def review_roles
    [
      Role.new('corr_author', [cloud]),
      Role.new('branch_first', [tifa]),
      Role.new('chair_reviewer', [barret]),
      Role.new('member_reviewer', [red_xiii, cait_sith]),
      Role.new('branch_final', [rufus])
    ]
  end

  def stage_events(stage)
    {
      submitted: [],
      first: %w[sent_to_branch_1st],
      committee: %w[sent_to_branch_1st sent_to_committee],
      final: %w[sent_to_branch_1st sent_to_committee sent_to_branch_final]
    }.fetch(stage)
  end
end
