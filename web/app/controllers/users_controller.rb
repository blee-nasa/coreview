# frozen_string_literal: true

# Controller for managing user accounts
# (only acessible to admin and branch-manager)
class UsersController < ApplicationController
  before_action :authenticate_user!
  respond_to :html, :json

  # In index the scope is defined by Pundit's UserPolicy
  def index
    authorize User
    @qsort = policy_scope(User).ransack(params[:q])
    @users = @qsort.result.paginate(page: params[:page], per_page: 15)
  end

  def show
    authorize User
    @user = User.find(params[:id])
    authorize @user
  end

  # def new
  #   @user = User.new
  # end
  #
  # def create
  #   @user = User.create(document_params)
  #   if @user.save
  #     redirect_to users_path
  #   else
  #     render :new
  #   end
  # end

  def edit
    authorize User
    @user = User.find_by(id: params[:id])
    authorize @user
  end

  def update
    authorize User
    @user = User.find(params[:id])
    if @user.update(secure_params)
      redirect_to users_path, notice: 'User updated.'
    else
      respond_with @user
    end
  end

  def destroy
    authorize User
    user = User.find(params[:id])

    if user.documents.exists?
      msg = 'User NOT deleted because they have documents in the system.'
    elsif user.groups.exists?
      msg = 'User NOT deleted because they are a member of one or more groups.'
    else
      user.destroy
      msg = 'User successfully deleted.'
    end

    redirect_to users_path, notice: msg
  end

  private

  def secure_params
    params.require(:user).permit(:admin, :mgmt, :active, :email, :name, :phone, :org, :affiliation)
  end
end
