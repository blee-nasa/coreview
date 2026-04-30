# frozen_string_literal: true

require 'test_helper'

class AttachedFileTest < ActiveSupport::TestCase
  test 'should not save AttachedFile without attachment' do
    attachedfile = AttachedFile.new
    attachedfile.document = documents(:one)
    assert_not attachedfile.save, 'Saved the article without an attachment'
  end

  test 'should save AttachedFile with attachment' do
    attachedfile = AttachedFile.new
    attachedfile.document = documents(:one)
    attachedfile.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    assert attachedfile.save
  end

  test 'should  save AttachedFile with 2 attachments' do
    attachedfile = AttachedFile.new
    attachedfile.document = documents(:one)
    attachedfile.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attachedfile.my_notes.attach(io: File.open(file_fixture('hello2.txt')), filename: 'hello2.txt')
    assert attachedfile.save
  end

  test 'should create labels for author revisions' do
    # Document Submitted to website
    document = documents(:new_submission)
    attachedfile = document.attached_files.first
    attachedfile.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attachedfile.save
    user = document.user

    attachedfile.create_label(user)
    assert_equal attachedfile.label, 'Original submission'
    assert attachedfile.submitted_by_author

    # Author submits revision before start of the document review
    attachedfile = AttachedFile.new
    attachedfile.my_content.attach(io: File.open(file_fixture('hello2.txt')), filename: 'hello2.txt')
    document.attached_files << attachedfile
    attachedfile.create_label(user)
    assert_equal attachedfile.label, 'Revised submission'
    assert attachedfile.submitted_by_author

    # Author submits revision while 1st review is in progress
    document.create_event(Event.e_types[:sent_to_branch_1st])
    attachedfile.create_label(user)
    assert_equal attachedfile.label, 'author (author to first_reviewer)'
    assert attachedfile.submitted_by_author

    # Author submits revision while committee review is in progress
    document.create_event(Event.e_types[:sent_to_committee])
    attachedfile.create_label(user)
    assert_equal attachedfile.label, 'author (author to editorial committee)'
    assert attachedfile.submitted_by_author

    # Author submits revision while committee review is in progress
    document.create_event(Event.e_types[:sent_to_branch_final])
    attachedfile.create_label(user)
    assert_equal attachedfile.label, 'author (author to final reviewer)'
    assert attachedfile.submitted_by_author
  end

  test 'should create labels for reviewer revisions' do
    # Document Submitted to website
    document = documents(:in_first_review)
    attachedfile = document.attached_files.first
    attachedfile.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attachedfile.save
    user = users(:reviewer)

    # First reviewer submits revision while 1st review is in progress
    attachedfile.create_label(user)
    assert_equal attachedfile.label, 'reviewer (first_reviewer to author)'
    assert_not attachedfile.submitted_by_author

    # Committee chair submits revision while committee review is in progress
    document.create_event(Event.e_types[:sent_to_committee])
    user.add_role :chair_reviewer, document
    attachedfile.create_label(user)
    assert_equal attachedfile.label, 'reviewer (committee chair to author)'
    assert_not attachedfile.submitted_by_author

    # Committee member submits revision while committee review is in progress
    document.create_event(Event.e_types[:sent_to_committee])
    user.remove_role :chair_reviewer, document
    user.add_role :member_reviewer, document
    attachedfile.create_label(user)
    assert_equal attachedfile.label, 'reviewer (committee member to author)'
    assert_not attachedfile.submitted_by_author

    # Committee member submits revision while committee review is in progress
    document.create_event(Event.e_types[:sent_to_branch_final])
    user.remove_role :member_reviewer, document
    user.add_role :branch_final, document
    attachedfile.create_label(user)
    assert_equal attachedfile.label, 'reviewer (final reviewer to author)'
    assert_not attachedfile.submitted_by_author
    # Rails.logger.info "DEBUG 5"
  end
end
