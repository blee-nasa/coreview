# frozen_string_literal: true

# Controller for creating, editing & deleting groups
# (only accessible to admin)
class GroupsController < ApplicationController
  before_action :authenticate_user!
  respond_to :html, :json

  def index
    @groups = policy_scope(Group)
  end

  def new
    @group = authorize authorize Group.new
  end

  def create
    @group = authorize Group.new(group_params)
    if @group.save
      redirect_to groups_path
    else
      render :new
    end
  end

  def edit
    @group = authorize Group.find_by(id: params[:id])
  end

  def update
    @group = authorize Group.find_by(id: params[:id])
    if @group.update(group_params)
      redirect_to groups_path, notice: 'Update was successful.'
    else
      render :edit
    end
  end

  def show
    @group = Group.find(params[:id])
  end

  # Only delete group if there are no reviews in progress
  def destroy
    @group = authorize Group.find(params[:id])
    if subject.documents.not_status_completed.empty?
      msg = "#{@group.name} was deleted from groups"
      @group.destroy
    else
      msg = 'Cannot delete. Group has one or more document reviews in progress.'
    end
    redirect_to groups_path, notice: msg
  end

  private

  def group_params
    params.require(:group).permit(:name, :subject_id, user_ids: [])
  end

end
