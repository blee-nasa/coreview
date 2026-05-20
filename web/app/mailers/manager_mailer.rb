class ManagerMailer < ApplicationMailer
  def assignment_reminder(manager, docs_pending_assignment)
    @docs_pending_assignment = docs_pending_assignment
    plural = @docs_pending_assignment.size > 1
    @phrases = {
        listed_below: "#{ plural ? "The documents listed below have" : "The document listed below has"} not yet been assigned reviewers:",
        at_least_one: "#{ plural ? "at least one of the documents" : "the document"} listed above."
      }
    mail(
      to: manager.email,
      subject: branded_subject('Pending Assignments Reminder')
    )
  end
end
