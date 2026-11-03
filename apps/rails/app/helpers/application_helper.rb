# frozen_string_literal: true

# Helper methods can be accessed by any view
module ApplicationHelper
  def category_label(category)
    I18n.t("activerecord.attributes.document.category_list.#{category}", default: category.to_s.humanize)
  end

  def help_path(str)
    "#{'/ddtr_review' if Rails.env.production?}/help_files/#{str}.html"
  end
end

# helper functions available tp all templates in the views directory
module ActionView
  # functions for formatting dates and text
  class Base
    def format_date(rec, format = '%-m/%d/%y, %I:%M %p', compare_date = true)
      return unless rec

      if compare_date
        date_of_change = DateTime.new(2022, 0o3, 0o1, 0, 0, 0)
        format = '%-m/%d/%y' if rec < date_of_change
      end
      rec.in_time_zone('Eastern Time (US & Canada)').strftime(format)
    end
  end
end
