# frozen_string_literal: true

require 'rails_helper'

RSpec.describe ReviewerAttrFinder, type: :model do
  it 'returns email or name of reviewer and corr_author' do
    users(:author).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_final_id: users(:branch_final).id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id)
    AssignReviewersToDocument.new(assignment).call
    expect(ReviewerAttrFinder.new(documents(:one), :corr_author, :name).call).to eq('author')
    expect(ReviewerAttrFinder.new(documents(:one), :corr_author, :email).call).to eq('author@gmail.com')
    expect(ReviewerAttrFinder.new(documents(:one), :branch_final, :name).call).to eq('final_reviewer')
    expect(ReviewerAttrFinder.new(documents(:one), :branch_final, :email).call).to eq('branch_mgmt@gmail.com')
    expect(ReviewerAttrFinder.new(documents(:one), :branch_first, :name).call).to eq('1st_reviewer')
    expect(ReviewerAttrFinder.new(documents(:one), :branch_first, :email).call).to eq('branch_first@gmail.com')
    expect(ReviewerAttrFinder.new(documents(:one), :chair_reviewer, :name).call).to eq('Joe_Blow')
    expect(ReviewerAttrFinder.new(documents(:one), :chair_reviewer, :email).call).to eq('chair@gmail.com')
    expect(ReviewerAttrFinder.new(documents(:one), :member_reviewer, :name).call).to eq('Dolly_Parton')
    expect(ReviewerAttrFinder.new(documents(:one), :member_reviewer, :email).call).to eq('member1@gmail.com')
    users(:member2).add_role :member_reviewer, documents(:one)
    expect(ReviewerAttrFinder.new(documents(:one), :member_reviewer, :name).call).to eq(['Dolly_Parton', 'Janis_Joplin'])
  end

  it 'returns nil if no one assigned to role' do
    users(:author).add_role :corr_author, documents(:one)
    Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id)
    expect(ReviewerAttrFinder.new(documents(:one), :member_reviewer, :name).call).to be_falsy
    expect(ReviewerAttrFinder.new(documents(:one), :member_reviewer, :email).call).to be_falsy
    expect(ReviewerAttrFinder.new(documents(:one), :branch_first, :name).call).to be_falsy
    expect(ReviewerAttrFinder.new(documents(:one), :branch_first, :email).call).to be_falsy
  end
end
