class ManagerMailer < ApplicationMailer
  def assignment_reminder docs_pending_assignment
    @docs_pending_assignment = docs_pending_assignment
    plural = @docs_pending_assignment.size > 1
    @phrases = {
        listed_below: "#{ plural ? "The documents listed below have" : "The document listed below has"} not yet been assigned reviewers:" ,
        at_least_one: "#{ plural ? "at least one of the documents" : "the document"} listed above."
      }
    mail(
      to: to_list,
      subject: branded_subject('Pending Assignments Reminder')
      
    )
  end

  private

  def to_list
    # TODO: broken - User.branch_mgmt etc. are not defined scopes, and subject
    # number prefixes (24, 26, 93) are hard-coded legacy conventions.
    # See ticket for redesign.
    # arry = User.branch_mgmt.pluck(:email)
    # @docs_pending_assignment.each do |doc|
    #   if doc.subject.start_with?('24')
    #     arry += User.composites_mgmt.pluck(:email)
    #   elsif doc.subject.start_with?('26')
    #     arry += User.metals_mgmt.pluck(:email)
    #   elsif doc.subject.start_with?('93')
    #     arry += User.srg_mgmt.pluck(:email)
    #   end
    # end
    # arry.uniq
  end

end
