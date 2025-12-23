# frozen_string_literal: true

# Filters Document::ActiveRecord_Relation to:
#    -Exclude user's own documents
#    -include only documents that user manages (as a branch manager or group leader)
class FetchManagedDocuments
  def initialize(documents, user)
    @documents = documents
    @user = user
  end

  def call
    # Start with the base query that excludes the current user's own documents
    query = @documents.where.not(user_id: @user.id)

    # Apply filters based on the user's role
    apply_role_filters(query)
  end

  private

  def apply_role_filters(query)
    if @user.branch_mgmt?
      # If the user is a branch manager, no further filtering needed
      query
    elsif @user.group_leader?
      # If the user is a group leader, filter by subject_ids of their groups
      subject_ids = @user.groups.select(:subject_id).distinct.pluck(:subject_id)
      query.where(subject_id: subject_ids)
    else
      # Return no documents if neither branch manager nor group leader
      Document.none
    end
  end
end
