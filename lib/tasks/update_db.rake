namespace :update_db do
  desc "TODO"
  task subject_category: :environment do
    Document.all.each do |doc|
      case doc.subject_category
      when '24  Composite Materials'
        doc.update_attribute(:subject, 1)
      when '26  Metallic Materials'
        doc.update_attribute(:subject, 2)
      when '27  Nonmetallic Materials'
        doc.update_attribute(:subject, 3)
      when '39  Structural Mechanics'
        doc.update_attribute(:subject, 4)
      when '93  Space Radiation'
        doc.update_attribute(:subject, 5)
      when '31  Engineering (General)'
        doc.update_attribute(:subject, 6)
      when '61  Computer Programming and Software'
        doc.update_attribute(:subject, 7)
      when '64  Numerical Analysis'
        doc.update_attribute(:subject, 8)
      when '00  Other'
        doc.update_attribute(:subject, 9)
      end
    end
  end

  task document_type: :environment do
    Document.all.each do |doc|
      case doc.document_type.to_i
      when 1
        doc.update_attribute(:category, :Journal_article)
      when 2
        doc.update_attribute(:category, :Book)
      when 3
        doc.update_attribute(:category, :TP)
      when 4
        doc.update_attribute(:category, :TM)
      when 5
        doc.update_attribute(:category, :Conf_paper)
      when 6
        doc.update_attribute(:category, :Conf_presentation)
      when 7
        doc.update_attribute(:category, :CR)
      when 8
        doc.update_attribute(:category, :CP)
      when 9
        doc.update_attribute(:category, :Video)
      when 10
        doc.update_attribute(:category, :Other)
      when 11
        doc.update_attribute(:category, :Abstract)
      when 12
        doc.update_attribute(:category, :SP)
      when 13
        doc.update_attribute(:category, :Conf_poster)
      when 14
        doc.update_attribute(:category, :Website)
      end
    end
  end

end
