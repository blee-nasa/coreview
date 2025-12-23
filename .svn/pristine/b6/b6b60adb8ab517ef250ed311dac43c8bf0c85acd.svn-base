# frozen_string_literal: true

namespace :ddtrb_subjects do
  desc 'Create Subject used by DDTRB'
  task create_records: :environment do
    Subject.create(name: 'Composite_Materials')
    Subject.create(name: 'Metallic_Materials')
    Subject.create(name: 'Nonmetallic_Materials')
    Subject.create(name: 'Structural_Mechanics')
    Subject.create(name: 'Space_Radiation')
    Subject.create(name: 'General_Engineering')
    Subject.create(name: 'Computer_Programming_and_Software')
    Subject.create(name: 'Numerical_Analysis')
    Subject.create(name: 'Other')
  end

  desc 'Assign subjects to Documents'
  task assign_subjects: :environment do
    Document.all.each do |doc|

      if doc.Composite_Materials_subject?
        doc_id = Subject.find_by_name('Composite_Materials').id
      elsif doc.Metallic_Materials_subject?
        doc_id = Subject.find_by_name('Metallic_Materials').id
      elsif doc.Nonmetallic_Materials_subject?
        doc_id = Subject.find_by_name('Nonmetallic_Materials').id
      elsif doc.Structural_Mechanics_subject?
        doc_id = Subject.find_by_name('Structural_Mechanics').id
      elsif doc.Space_Radiation_subject?
        doc_id = Subject.find_by_name('Space_Radiation').id
      elsif doc.General_Engineering_subject?
        doc_id = Subject.find_by_name('General_Engineering').id
      elsif doc.Computer_Programming_and_Software_subject?
        doc_id = Subject.find_by_name('Computer_Programming_and_Software').id
      elsif doc.Numerical_Analysis_subject?
        doc_id = Subject.find_by_name('Numerical_Analysis').id
      elsif doc.Other_subject?
        doc_id = Subject.find_by_name('Other').id
      end
      doc.update_attribute :subject_id, doc_id
    end
  end
end
