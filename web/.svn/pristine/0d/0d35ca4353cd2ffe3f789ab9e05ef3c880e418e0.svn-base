# frozen_string_literal: true

require 'test_helper'

class NotifyAssigneesTest < ActiveSupport::TestCase
  test 'STARTS WITH BRANCH-FINAL-REVIEW WHEN FAST TRACK REVIEW' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:one)).call,
                 'The final reviewer, final_reviewer, was notified that the document is ready for final review.',
                 'Final reviewer not notified of fast track review'
  end

  test 'ALL REVIEWERS NOTIFIED WHEN THERE ARE CHANGES IN WHO IS ASSIGNED TO DOCUMENT' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(documents(:one)).call
    # Changing assignment of branch final reviewer from users(:branch_final) to users(:two)
    Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:two).id)
    assert_equal NotifyAssignees.new(documents(:one)).call, 'Reviewers notified of changed assignments',
                 'Failed to notify that the final reviewer had been changed'
  end

  test 'STARTS WITH BRANCH FIRST WHEN DOCUMENT IS  ASSIGNED 3-STAGE REVIEW [FIRST, COMMITTEE, FINAL]' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:one)).call,
                 'The first reviewer, 1st_reviewer, was notified that the document is ready for review.',
                 'First reviewer not notified'
  end

  test 'STARTS WITH BRANCH FIRST WHEN DOCUMENT IS  ASSIGNED 2-STAGE REVIEW [FIRST, FINAL]' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:one)).call,
                 'The first reviewer, 1st_reviewer, was notified that the document is ready for review.',
                 'First reviewer not notified'
  end

  test 'STARTS WITH COMMITTEE WHEN DOCUMENT IS ASSIGNED 2-STAGE REVIEW [COMMITTEE, FINAL]' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id,
                                chair_id: users(:chair).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:one)).call,
                 'The chair person, Joe_Blow, and  committee members (if any) were '\
                     'notified that the document is ready for review.',
                 'Committee not notified'
  end

  test 'STARTS WITH SRG COMMITTEE WHEN RADIATION DOC ASSIGNED 3-STAGE REVIEW [COMMITTEE, SRG_MGMT, FINAL]' do
    users(:two).add_role :corr_author, documents(:srg)
    assignment = Assignment.new(doc_id: documents(:srg).id, branch_first_id: users(:srg_mgmt).id,
                                chair_id: users(:chair).id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:srg)).call,
                 'The chair person, Joe_Blow, and  committee members (if any) were notified '\
                     'that the document is ready for review.',
                 'Chair not notified that committee review of radiation document has started.'
  end

  test 'STARTS WITH SRG COMMITTEE WHEN  RADIATION DOC HAS 2-STAGE REVIEW [COMMITTEE, FINAL]' do
    users(:two).add_role :corr_author, documents(:srg)
    assignment = Assignment.new(doc_id: documents(:srg).id, branch_first_id: users(:srg_mgmt).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:srg)).call,
                 'The SRG mgmt reviewer, srg_mgmt, was notified that the document is ready for review.',
                 'Srg-mgmt-reviewer not notified that srg-mgmt review of radiation document has started.'
  end

  test 'STARTS WITH SRG MGMT REVIEW WHEN RADIATION DOC HAS 2-STAGE REVIEW [SRG_MGMT, FINAL]' do
    users(:two).add_role :corr_author, documents(:srg)
    assignment = Assignment.new(doc_id: documents(:srg).id, branch_first_id: users(:srg_mgmt).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:srg)).call,
                 'The SRG mgmt reviewer, srg_mgmt, was notified that the document is ready for review.',
                 'SRG mgmt not notified of first review'
  end
end
