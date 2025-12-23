# frozen_string_literal: true

# Helper methods for views in archived_docs directory
module ArchivedDocsHelper
  def alt_format_date(rec, format = '%b %d, %Y')
    return unless rec

    rec.in_time_zone('Eastern Time (US & Canada)').strftime(format)
  end

  def category_label(category)
    I18n.t("activerecord.attributes.document.category_list.#{category}", default: category.to_s.humanize)
  end

  def subject_label(subject)
    I18n.t("activerecord.attributes.document.subject_list.#{subject}", default: subject.to_s.humanize)
  end

  def translated_subjects(subjects)
    subjects.map do |subject|
      [
        I18n.t("activerecord.attributes.document.subject_list.#{subject.name}", default: subject.name.humanize),
        subject.id
      ]
    end
  end
end
