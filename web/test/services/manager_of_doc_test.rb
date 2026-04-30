# frozen_string_literal: true

require 'test_helper'

class ManagerOfDocTest < ActiveSupport::TestCase
  test 'branch mgmt manages all doc regardless of subject' do
    user = users(:one)
    user.mgmt = 1
    doc = documents(:two)   # subject is Metallic_Materials
    assert ManagerOfDoc.new(doc, user).call, 'returned false for does branch head manage Metals document'
    doc = documents(:srg)   # subject is Space Radiation
    assert ManagerOfDoc.new(doc, user).call, 'returned false for does branch head manage SRG document'
  end

  test 'srg_mgmt manages only space radiation docs' do
    user = users(:srg_mgmt)
    doc = documents(:one) # subject is composites
    assert_not ManagerOfDoc.new(doc, user).call, 'falsely asserted srg leader manages composites doc'
    doc = documents(:srg)
    assert ManagerOfDoc.new(doc, user).call, 'should asser that srg leader manages radiation doc'
  end

  test 'composites mgmt manages only composites  docs' do
    user = users(:one) # user is composites group leader
    doc = documents(:three) # subject is composites
    # puts "HELLO #{user.groups.first.subject.name}  #{doc.subject.name}"
    assert ManagerOfDoc.new(doc, user).call, 'should assert that composites leader manages composites doc'
    doc = documents(:srg)
    assert_not ManagerOfDoc.new(doc, user).call, 'should not assert that composites leader manages radiation doc'
  end

  test 'metals mgmt manages only metals docs' do
    user = users(:metals_mgmt) # Metals group leader
    doc = documents(:two) # Subject is metals
    # puts "HELLO #{user.groups.first.subject.name}  #{doc.subject.name}"
    assert ManagerOfDoc.new(doc, user).call, 'should assert that metals leader manages metals doc'
    doc = documents(:three) # Subject is non-metallic
    assert_not ManagerOfDoc.new(doc, user).call, 'should not assert that metals leader manages nonmetals doc'
  end
end
