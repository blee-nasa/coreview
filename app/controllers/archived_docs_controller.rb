# frozen_string_literal: true

# Displays a searchable and paginated list of completed (approved) documents. This view is used to browse, filter and
# access documents that have successfully completed the full review process.
class ArchivedDocsController < ApplicationController
  before_action :authenticate_user!
  before_action :apply_year_filter

  # Called when "Archive" is selected from the navbar
  def index
    base_scope = DocumentPolicy::ApprovedScope.new(current_user, Document)
                                              .resolve
                                              .includes(:subject, :user, :authors)
                                              .joins(:authors)

    result = build_query(base_scope)

    @approved_docs = result
                       .distinct
                       .includes(:subject, :user)  # keep includes for these
                       .preload(:authors)          # force separate query for authors
                       .paginate(page: params[:page], per_page: 15)

    @subjects = Subject.order(:sort)
    @users    = User.order(:name)
    @years    = (2020..Date.today.year).to_a.reverse
  end

  private

  def build_query(scope)
    @qsort = scope.ransack(params[:q])
    @qsort.result
  end

  # Extracted from archived_docs action
  def apply_year_filter
    params[:q] ||= {}
    year = params.dig(:q, :created_at_year)&.to_i

    if year.present? && year.between?(2020, Date.today.year)
      @selected_year = year
      params[:q][:created_at_gteq] = Date.new(year, 1, 1).beginning_of_day
      params[:q][:created_at_lteq] = Date.new(year, 12, 31).end_of_day
    else
      @selected_year = nil
    end
  end
end
