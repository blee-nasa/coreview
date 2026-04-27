# frozen_string_literal: true

require 'rails_helper'

RSpec.describe AssignReviewersToDocument, type: :model do
  it "assigns 'final_reviewer' for fast_track review" do
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id)
    expect(AssignReviewersToDocument.new(assignment).call).to be_truthy
    users = User.with_role(:branch_final, documents(:one))
    expect(users.count).to eq(1)
    expect(users.first.email).to eq('branch_mgmt@gmail.com')
  end

  it "assigns 'reviewers' for full_review" do
    assignment = Assignment.new(doc_id: documents(:three).id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                member2_id: users(:member2).id,
                                branch_final_id: users(:branch_final).id)
    expect(AssignReviewersToDocument.new(assignment).call).to be_truthy
    expect(User.with_role(:branch_first, documents(:three)).count).to eq(1)
    expect(User.with_role(:branch_first, documents(:three)).first.email).to eq('branch_first@gmail.com')
    expect(User.with_role(:branch_final, documents(:three)).count).to eq(1)
    expect(User.with_role(:branch_final, documents(:three)).first.email).to eq('branch_mgmt@gmail.com')
    expect(User.with_role(:chair_reviewer, documents(:three)).count).to eq(1)
    expect(User.with_role(:chair_reviewer, documents(:three)).first.email).to eq('chair@gmail.com')
    expect(User.with_role(:member_reviewer, documents(:three)).count).to eq(2)
    expect(User.with_role(:member_reviewer, documents(:three)).pluck(:email)).to include('member1@gmail.com')
    expect(User.with_role(:member_reviewer, documents(:three)).pluck(:email)).to include('member2@gmail.com')

    assignment = Assignment.new(doc_id: documents(:three).id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                member2_id: users(:member2).id,
                                member3_id: users(:one).id,
                                branch_final_id: users(:branch_final).id)
    expect(AssignReviewersToDocument.new(assignment).call).to be_truthy
    expect(User.with_role(:member_reviewer, documents(:three)).count).to eq(3)
    expect(User.with_role(:member_reviewer, documents(:three)).pluck(:email)).to include('composites_leader1@nasa.gov')

    assignment = Assignment.new(doc_id: documents(:three).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                member2_id: users(:member2).id,
                                member3_id: users(:one).id,
                                branch_final_id: users(:branch_final).id)
    expect(AssignReviewersToDocument.new(assignment).call).to be_truthy
    expect(User.with_role(:branch_first, documents(:three)).count).to eq(0)

    assignment = Assignment.new(doc_id: documents(:three).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id,
                                member2_id: users(:member2).id,
                                member3_id: users(:one).id,
                                branch_final_id: users(:two).id)
    expect(AssignReviewersToDocument.new(assignment).call).to be_truthy
    expect(User.with_role(:branch_final, documents(:three)).count).to eq(1)
    expect(User.with_role(:branch_final, documents(:three)).first.email).to eq('composites_leader2@nasa.gov')
  end
end
