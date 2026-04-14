# frozen_string_literal: true

require 'test_helper'

class NotifyAssigneesTest < ActiveSupport::TestCase
  test 'starts with branch final review when fast track review' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:one)).call,
                 'The final reviewer, final_reviewer, was notified that the document is ready for final review.',
                 'Final reviewer not notified of fast track review'
  end

  test 'notifies all reviewers when assignments are changed' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(documents(:one)).call
    # Changing assignment of branch final reviewer from users(:branch_final) to users(:two)
    Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:two).id)
    assert_equal NotifyAssignees.new(documents(:one)).call, 'Reviewers notified of changed assignments',
                 'Failed to notify that the final reviewer had been changed'
  end

  test 'starts with branch first when document is assigned 3-stage review [first, committee, final]' do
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

  test 'starts with branch first when document is assigned 2-stage review [first, final]' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:one)).call,
                 'The first reviewer, 1st_reviewer, was notified that the document is ready for review.',
                 'First reviewer not notified'
  end

  test 'starts with committee when document is assigned 2-stage review [committee, final]' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id,
                                chair_id: users(:chair).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:one)).call,
                 'The chair person, Joe_Blow, and  committee members (if any) were '\
                     'notified that the document is ready for review.',
                 'Committee not notified'
  end

  test 'starts with SRG committee when radiation doc is assigned 3-stage review [committee, srg_mgmt, final]' do
    users(:two).add_role :corr_author, documents(:srg)
    assignment = Assignment.new(doc_id: documents(:srg).id, branch_first_id: users(:srg_mgmt).id,
                                chair_id: users(:chair).id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:srg)).call,
                 'The chair person, Joe_Blow, and  committee members (if any) were notified '\
                     'that the document is ready for review.',
                 'Chair not notified that committee review of radiation document has started.'
  end

  test 'starts with SRG committee when radiation doc has 2-stage review [committee, final]' do
    users(:two).add_role :corr_author, documents(:srg)
    assignment = Assignment.new(doc_id: documents(:srg).id, branch_first_id: users(:srg_mgmt).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:srg)).call,
                 'The SRG mgmt reviewer, srg_mgmt, was notified that the document is ready for review.',
                 'Srg-mgmt-reviewer not notified that srg-mgmt review of radiation document has started.'
  end

  test 'starts with SRG mgmt review when radiation doc has 2-stage review [srg_mgmt, final]' do
    users(:two).add_role :corr_author, documents(:srg)
    assignment = Assignment.new(doc_id: documents(:srg).id, branch_first_id: users(:srg_mgmt).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    assert_equal NotifyAssignees.new(documents(:srg)).call,
                 'The SRG mgmt reviewer, srg_mgmt, was notified that the document is ready for review.',
                 'SRG mgmt not notified of first review'
  end

  test 'routes directly to final when only a final reviewer is assigned regardless of role insertion order' do
    users(:branch_final).add_role :branch_final, documents(:one)
    users(:one).add_role :corr_author, documents(:one)
    assert_equal NotifyAssignees.new(documents(:one)).call,
                 'The final reviewer, final_reviewer, was notified that the document is ready for final review.',
                 'Fast-track to final failed when branch_final role was inserted before corr_author'
  end

  test 'sets first-branch-ended status when starting committee review without a first reviewer' do
    users(:one).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(documents(:one)).call
    assert documents(:one).reload.status_DS_FIRST_BRANCH_REV_ENDED?,
           'status should be DS_FIRST_BRANCH_REV_ENDED when committee review starts with no first reviewer'
  end

  test 'advances to committee when first reviewer is removed during reassignment' do
    users(:one).add_role :corr_author, documents(:one)
    # initial assignment with first reviewer
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(documents(:one)).call
    # reassignment - remove first reviewer, keep committee and final
    reassignment = Assignment.new(doc_id: documents(:one).id,
                                  chair_id: users(:chair).id,
                                  branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(reassignment).call
    NotifyAssignees.new(documents(:one).reload).call
    assert documents(:one).reload.status_DS_FIRST_BRANCH_REV_ENDED?,
           'status should advance to DS_FIRST_BRANCH_REV_ENDED when first reviewer is removed during reassignment'
  end

  test 'advances to final when first reviewer is removed and no committee during reassignment' do
    users(:one).add_role :corr_author, documents(:one)
    # initial assignment with first reviewer
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_first_id: users(:branch_first).id,
                                branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    NotifyAssignees.new(documents(:one)).call
    # reassignment - remove first reviewer, only final remains
    reassignment = Assignment.new(doc_id: documents(:one).id,
                                  branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(reassignment).call
    NotifyAssignees.new(documents(:one).reload).call
    assert documents(:one).reload.sent_to_branch_final?,
           'document should advance to final review when first reviewer is removed and no committee assigned'
  end
end
