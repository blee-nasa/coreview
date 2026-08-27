# frozen_string_literal: true

# Controller for managing subjects for documents
# (only accessible to admin)
class SubjectsController < ApplicationController
  before_action :authenticate_user!
  respond_to :html, :json

  def index
    @subjects = policy_scope(Subject).order(:sort)
  end

  def new
    @subject = authorize Subject.new
  end

  def create
    @subject = authorize Subject.new(subject_params)
    if @subject.save
      redirect_to subjects_path
    else
      render :new # app/models/subject.rb
    end
  end

  def update
    @subject = authorize Subject.find_by(id: params[:id])
    respond_to do |format|
      @subject.update(subject_params)
      format.json { respond_with_bip(@subject) }
    end
  end

  def destroy
    @subject = authorize Subject.find(params[:id])
    if @subject.documents.count.zero?
      msg = "#{@subject.name} deleted from subjects"
      @subject.destroy
    else
      msg = 'Cannot delete. Subject is referenced by document.'
    end
    redirect_to subjects_path, notice: msg
  end

  def sort
    authorize Subject
    params[:subject].each_with_index do |id, index|
      Subject.where(id: id).update_all(sort: index + 1)
    end
    head :ok
  end

  private

  def subject_params
    params.require(:subject).permit(:name)
  end
end
