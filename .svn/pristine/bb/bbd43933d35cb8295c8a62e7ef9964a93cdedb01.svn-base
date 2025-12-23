namespace :user do
  task list_emails: :environment do
    File.open("ddtr_review_user_list.txt", "w+") do |f|
      User.find_each.each do |u|
        f.write("#{u.email};\n")
      end
    end
  end

  task list_names: :environment do
    File.open("oltaris_user_list.txt", "w") do |f|
      f2 = File.open(Rails.root.join('tmp', 'typescript.txt'))
      records = f2.readlines
      records.each do |row|
        str = row[2..-1].chop.chop.strip
        puts str if str.match(/\s/)
      end
    end
  end
end
