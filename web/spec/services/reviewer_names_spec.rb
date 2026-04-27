# frozen_string_literal: true

require 'rails_helper'

RSpec.describe ReviewerNames, type: :model do
  it 'returns hash containing names of reviewers who are assigned to document' do
    users(:author).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id,
                                branch_final_id: users(:branch_final).id,
                                branch_first_id: users(:branch_first).id,
                                chair_id: users(:chair).id,
                                member1_id: users(:member1).id, member2_id: users(:member2).id)
    AssignReviewersToDocument.new(assignment).call
    hsh = ReviewerNames.new(documents(:one)).call
    expect(hsh['branch_final']).to eq(['final_reviewer'])
    expect(hsh['branch_first']).to eq(['1st_reviewer'])
    expect(hsh['chair_reviewer']).to eq(['Joe_Blow'])
    expect(hsh['member_reviewer']).to eq(%w[Dolly_Parton Janis_Joplin])
  end

  it 'no key in hash if role is unassigned' do
    users(:author).add_role :corr_author, documents(:one)
    assignment = Assignment.new(doc_id: documents(:one).id, branch_final_id: users(:branch_final).id)
    AssignReviewersToDocument.new(assignment).call
    hsh = ReviewerNames.new(documents(:one)).call
    expect(hsh).to have_key('branch_final')
    expect(hsh).not_to have_key('branch_first')
    expect(hsh).not_to have_key('chair_reviewer')
    expect(hsh).not_to have_key('member_reviewer')
  end
end
