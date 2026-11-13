# frozen_string_literal: true

# Lets classic-interface users switch between CoReview 2.0 and the classic UI.
class SpaPreferencesController < ApplicationController
  before_action :authenticate_user!

  def update
    use_spa = params[:use_spa] == '1'
    current_user.update!(spa_opt_out: !use_spa)
    if use_spa
      redirect_to spa_login_path, status: :see_other
    else
      redirect_to edit_user_registration_path, status: :see_other,
                                               notice: "You've opted out of CoReview 2.0."
    end
  end
end
