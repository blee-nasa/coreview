# frozen_string_literal: true

# Controller for assigning reviewers to documents
class AssignmentsController < ApplicationController
  before_action :authenticate_user!

  # called when Branch=>Assign_reviewers is selected from main menu#
  # Scope is defined by Pundit's AssignmentPolicy
  def index
    authorize Assignment
    @qsort = policy_scope(Assignment).ransack(params[:q])
    @documents = @qsort.result
  end

  # The show method only needs info already stored in the document
  def show
    attr = {}
    attr.store(:doc_id, params[:id])
    @assignment = Assignment.new(attr)
    authorize Assignment
  end

  # using edit method instead of new so that the document id
  # can be passed in as a parameter
  def edit
    @doc = Document.find(params[:id])
    @assignment = CreateAssignmentFromDocument.new(@doc).call
    authorize Assignment
  end

  # called after management assigns reviewers or updates existing assignments
  def create
    attr = params['assignment']
    @assignment = Assignment.new(attr)
    authorize Assignment
    if @assignment.valid?
      notice = assign_and_notify
      respond_to do |format|
        format.html {
          flash[:notice] = notice
          redirect_to assignments_path
        }
        format.json {
          render json: {
            assignment: @assignment,
            reviewPhase: @assignment.document.editorial_review_ended? ? "final" : @assignment.document.first_branch_ended? ? "committee" : "initial",
            notice: notice
          },
          status: :created
        }
      end
    else
      @doc = @assignment.document
      respond_to do |format|
        format.html { render :edit }
        format.json do
          render json: { error: "Invalid assignment" }, status: :unprocessable_entity
        end
      end
    end
  end

  private

  # 2 service objects are called:
  #
  # The AssignReviewersToDocument service assigns roles to users for given document (first_reviewer, committee_chair,
  # committee members, final_reviewer)
  #
  # The NotifyAssignees service 1) updates document status , 2) notifies users of the assignment, 3) and returns message
  def assign_and_notify
    if AssignReviewersToDocument.new(@assignment).call
      NotifyAssignees.new(@assignment.document).call
    else
      'Reviewers not changed.'
    end
  end
end
