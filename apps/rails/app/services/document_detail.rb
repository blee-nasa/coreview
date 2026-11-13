# frozen_string_literal: true

# Builds the SPA document page payload, limited to what the user may see and do.
# `routes` is the calling controller, so paths keep the deployment's path prefix.
class DocumentDetail
  include DocumentsHelper

  def initialize(document, user, routes)
    @document = document
    @user = user
    @routes = routes
    @policy = DocumentPolicy.new(user, document)
  end

  def call
    attributes.merge(
      contact: @document.user && { name: @document.user.name, email: @document.user.email },
      authors: @document.authors.map do |author|
        { id: author.id, userId: author.user_id, name: author.name, affiliation: author.affiliation,
          phone: author.extension, email: author.email }
      end,
      reviewers: reviewers,
      events: @document.events.map { |event| { type: event.e_type, at: event.time_stamp&.iso8601 } },
      viewerRoles: my_roles(@document, @user).split(', '),
      reviewNotice: review_notice,
      approveAction: approve_action,
      revisionTarget: revision_target,
      revisions: revisions,
      canRedact: @policy.redact?,
      canDelete: !!@policy.destroy?,
      canEdit: @policy.edit?,
      assignmentPath: AssignmentPolicy.new(@user, @document).edit? ? @routes.edit_assignment_path(@document) : nil,
      formPath: @document.status_completed? && @policy.show_approved? ? @routes.dl_strives_form_approved_doc_path(@document) : nil
    )
  end

  private

  def attributes
    {
      id: @document.id,
      title: @document.title,
      category: @document.category,
      otherDocType: @document.other_doc_type.presence,
      subject: @document.subject && document_subject_label(@document.subject),
      subjectId: @document.subject_id,
      otherSubject: @document.other.presence,
      srg: srg?,
      stage: DocumentStatus.new(@document, true).call,
      submittedAt: @document.created_at.iso8601,
      dueDate: @document.date_due&.iso8601,
      wbs: @document.wbs.presence,
      availability: @document.availability.presence,
      conferenceName: @document.conference_name.presence,
      conferenceLocation: @document.conference_location.presence,
      conferenceDate: @document.date_conference&.iso8601,
      presenter: @document.presenter.presence,
      notes: @document.notes.presence
    }
  end

  def srg?
    @document.subject&.name?('Space_Radiation') || false
  end

  def reviewers
    REVIEWER_ROLES.flat_map do |role|
      User.with_role(role, @document).order(:name).map do |reviewer|
        { role: reviewer_role_label(role, @document), name: reviewer.name, email: reviewer.email }
      end
    end
  end

  def role?(role)
    @user.has_role?(role, @document)
  end

  # Mirrors documents/_msg_to_reviewer and _rad_msg_to_reviewer.
  def review_notice
    return if @document.status_completed? || DocumentStatus.new(@document).call == 'FastTrack'

    srg? ? srg_review_notice : branch_review_notice
  end

  def branch_review_notice
    if role?(:branch_first) && role?(:branch_final)
      'finalAwaitsCommittee' if @document.editorial_review?
    elsif role?(:branch_final) && !@document.editorial_review_ended?
      'finalAwaitsCommittee'
    elsif role?(:branch_first) && @document.first_branch_ended?
      'firstEnded'
    elsif on_committee?(@document, @user)
      if @document.editorial_review_ended?
        'committeeEnded'
      elsif @document.first_review?
        'committeeAwaitsFirst'
      end
    end
  end

  def srg_review_notice
    if on_committee?(@document, @user) && @document.editorial_review_ended?
      'srgCommitteeEnded'
    elsif role?(:branch_first)
      if @document.first_branch_ended?
        'srgManagementEnded'
      elsif !@document.editorial_review_ended?
        'srgManagementAwaitsCommittee'
      end
    elsif role?(:branch_final)
      'finalAwaitsSrgManagement' unless @document.first_branch_ended?
    end
  end

  # Mirrors ApproveDocument's branching, so the label names what approving will do.
  def approve_action
    return unless @policy.approve?

    if @document.first_review?
      srg? || @document.my_next == 'final' ? 'final' : 'committee'
    elsif @document.editorial_review?
      @document.my_next == 'final' ? 'final' : 'srgManagement'
    elsif @document.sent_to_branch_final?
      'complete'
    end
  end

  # Who an uploaded revision goes to; mirrors the legacy edit and show pages.
  def revision_target
    return unless @policy.create_attached_file?
    return 'archive' if @document.status_completed?
    return 'author' unless @document.user_id == @user.id

    if @document.status_DS_SUBMITTED?
      'submission'
    elsif @document.sent_to_branch_final?
      'finalReviewer'
    elsif @document.first_review?
      srg? ? 'srgManagement' : 'firstReviewer'
    elsif @document.editorial_review?
      'committee'
    end
  end

  def revisions
    @document.attached_files.order(created_at: :desc, id: :desc).map do |revision|
      {
        id: revision.id,
        label: revision.label,
        uploadedAt: revision.created_at.iso8601,
        versionTag: revision.version_tag,
        content: file(revision.my_content, revision.content_file_available?),
        notes: file(revision.my_notes, revision.notes_file_available?),
        canTag: AttachedFilePolicy.new(@user, revision).tag?
      }
    end
  end

  def file(attachment, available)
    return unless available

    { name: attachment.filename.to_s, path: @routes.rails_blob_path(attachment, disposition: 'attachment') }
  end
end
