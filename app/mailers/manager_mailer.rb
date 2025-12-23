class ManagerMailer < ApplicationMailer
  def email docs_pending_assignment
    @docs_pending_assignment = docs_pending_assignment
    mail(to: to_list, subject: 'DDTRB Document Review: Documents Pending Assignment')
  end

  private

  def to_list
    arry = User.branch_mgmt.pluck(:email)
    @docs_pending_assignment.each do |doc|
      if doc.subject.start_with?('24')
        arry += User.composites_mgmt.pluck(:email)
      elsif doc.subject.start_with?('26')
        arry += User.metals_mgmt.pluck(:email)
      elsif doc.subject.start_with?('93')
        arry += User.srg_mgmt.pluck(:email)
      end
    end
    arry.uniq
  end

end
