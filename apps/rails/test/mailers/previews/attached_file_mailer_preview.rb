# Preview all emails at http://localhost:3000/rails/mailers/attached_file_mailer
class AttachedFileMailerPreview < ActionMailer::Preview

  # Answers the mailer's recipient lookups from the Midgar cast instead of the database.
  class Mailer < AttachedFileMailer
    self.mailer_name = 'attached_file_mailer'

    private

    def submission_to_list = Midgar.group_leaders.map(&:email)

    def submission_cc_list(to_list)
      (Midgar.branch_mgmt.map(&:email) << @document.user.email) - to_list
    end

    def to_reviewer
      names = if @document.first_review? then %w[branch_first]
              elsif @document.editorial_review? then %w[chair_reviewer member_reviewer]
              else %w[branch_final]
              end
      @document.roles.select { |r| names.include?(r.name) }.flat_map(&:users)
    end

    def committee
      @document.roles.select { |r| %w[chair_reviewer member_reviewer].include?(r.name) }
               .flat_map { |r| r.users.map(&:email) }
    end

    def reviewer_email(role)
      @document.roles.find { |r| r.name == role.to_s }.users.first.email
    end
  end

  def submission_notice
    Mailer.with(document: Midgar.document(stage: :submitted)).submission_notice
  end

  def submission_notice_radiation
    Mailer.with(document: Midgar.radiation_document(stage: :submitted)).submission_notice
  end

  def revision_to_reviewer
    Mailer.with(
      document: Midgar.document,
      message: "Fixed the typos. Also removed the part where I called Materia \"basically magic rocks.\""
    ).revision_to_reviewer
  end

  def revision_to_author
    Mailer.with(
      document: Midgar.document,
      message: "Section 3 cites \"trust me\" as its only source. Also, please stop calling the Buster Sword \"a big ol' slab of iron.\"",
      from: Midgar.tifa
    ).revision_to_author
  end

  def revision_after_approval
    Mailer.with(document: Midgar.document(stage: :final, status: 'completed')).revision_after_approval
  end

  def notice_to_final
    Mailer.with(document: Midgar.document(stage: :final), fasttrack: false).notice_to_final
  end

  def notice_to_final_fasttrack
    Mailer.with(document: Midgar.document(stage: :final), fasttrack: true).notice_to_final
  end

  def notice_to_committee
    Mailer.with(document: Midgar.document(stage: :committee)).notice_to_committee
  end

  def notice_to_first
    Mailer.with(document: Midgar.document(stage: :first)).notice_to_first
  end

  def change_notice
    Mailer.with(document: Midgar.document).change_notice
  end

  def approval_notice
    Mailer.with(document: Midgar.document(stage: :final, status: 'completed')).approval_notice
  end

  def withdrawal_notice
    Mailer.with(document: Midgar.document, user: Midgar.cloud).withdrawal_notice
  end

end
