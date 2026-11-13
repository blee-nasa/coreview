# frozen_string_literal: true

# Helper methods for views in documents directory
module DocumentsHelper
  def on_committee?(doc, user)
    user.has_role?(:member_reviewer, doc) || user.has_role?(:chair_reviewer, doc)
  end

  def author_list
    list = []
    User.all.to_a.sort_by(&:alt_name).each do |u|
      list << ["#{u.name};#{u.org};#{u.phone};#{u.email}", u.name]
    end
    list
  end

  def skip_first_reviewer(doc)
    doc.status >= Document.status_DS_FIRST_BRANCH_REV_ENDED ||
      doc.subject.name?('Space_Radiation') ||
      doc.subject.name?('Metallic_Materials') || doc.subject.name?('Composite_Material')
  end

  def first_review_label(doc)
    if doc.subject.name?('Space_Radiation')
      'Send to committee'
    else
      'Send to first reviewer'
    end
  end

  def editorial_review_label(doc)
    if doc.subject.name?('Space_Radiation')
      'Send to SRG mgmt'
    else
      'Send to committee'
    end
  end

  def approve_first_review_label(doc)
    if doc.subject.name?('Space_Radiation')
      'Approve & Send to final review'
    else
      'Approve & Send to editorial committee'
    end
  end

  def approve_editorial_review_label(doc)
    if doc.subject.name?('Space_Radiation')
      'Approve & Send to SRG mgmt review'
    else
      'Approve & Send to final review'
    end
  end

  def reviewers_have_been_assigned(doc)
    doc.status && doc.status > Document.status_DS_SUBMITTED
  end

  def availability_types
    ['Publicly Available', 'ITAR', 'EAR', 'SBIR / STTR', 'Limited Rights Data',
     'Trade Secret', ' Space Act Agreement', 'Copyrighted',
     'Subject to NASA Internet publishing guidelines',
     'Document disclosing an invention', 'SBU']
  end

  def reviewer_link_name(role, doc)
    arry = User.with_role(role, doc)
    arry.empty? ? 'Assign' : 'Update'
  end

  REVIEWER_ROLES = %i[branch_first chair_reviewer member_reviewer branch_final].freeze

  def reviewer_role_label(role, doc)
    case role
    when :branch_first then doc.subject.name?('Space_Radiation') ? 'SRG-mgmt' : 'first'
    when :chair_reviewer then 'ed. chair'
    when :member_reviewer then 'ed. member'
    when :branch_final then 'final'
    end
  end

  def my_roles(doc, user)
    REVIEWER_ROLES.select { |role| user.has_role?(role, doc) }.map { |role| reviewer_role_label(role, doc) } * ', '
  end

  def document_subject_label(subject)
    I18n.t("activerecord.attributes.document.subject_list.#{subject.name}", default: subject.name.humanize)
  end

end
