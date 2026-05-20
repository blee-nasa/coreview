# Preview all emails at http://localhost:3000/rails/mailers/manager_mailer_preview
class ManagerMailerPreview < ActionMailer::Preview

  FakeDoc = Struct.new(:title, :subject, :user, :id) do
    def to_param
      id.to_s
    end
  end
  FakeSubject = Struct.new(:name)
  FakeUser = Struct.new(:name)
  FakeManager = Struct.new(:email)

  PREVIEW_DOCS = [
    FakeDoc.new('Mako Reactor Structural Integrity Under Sustained Load', FakeSubject.new('Composites'),       FakeUser.new('Barret Wallace'), 1),
    FakeDoc.new('Materia Compatibility in High-Radiation Environments',   FakeSubject.new('Space Radiation'),  FakeUser.new('Aerith Gainsborough'), 2),
    FakeDoc.new('Buster Sword Alloy Fatigue Analysis',                    FakeSubject.new('Metals'),           FakeUser.new('Cloud Strife'), 3),
    FakeDoc.new('A Comprehensive Multi-Phase Investigation into the Long-Term Thermodynamic and Structural Implications of Sustained Mako Energy Extraction on Subsurface Geological Formations in the Greater Midgar Metropolitan Area and Surrounding Regions, With Particular Emphasis on Load Balancing Across the Shinra Planetary Power Grid Under Peak Demand Conditions', FakeSubject.new('General Engineering'), FakeUser.new('Tifa Lockhart'), 4),
    FakeDoc.new('Highwind Airframe Vibration at Cruise Altitude',         FakeSubject.new('Composites'),       FakeUser.new('Cid Highwind'), 5),
  ].freeze

  PREVIEW_MANAGER = FakeManager.new('branch.manager@example.com')

  def assignment_reminder
    ManagerMailer.assignment_reminder(PREVIEW_MANAGER, PREVIEW_DOCS)
  end

end
