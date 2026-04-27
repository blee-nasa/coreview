# frozen_string_literal: true

require 'rails_helper'

RSpec.describe AttachedFile, type: :model do
  it 'should not save AttachedFile without attachment' do
    attachedfile = AttachedFile.new
    attachedfile.document = documents(:one)
    expect(attachedfile.save).to be_falsy
  end

  it 'should save AttachedFile with attachment' do
    attachedfile = AttachedFile.new
    attachedfile.document = documents(:one)
    attachedfile.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    expect(attachedfile.save).to be_truthy
  end

  it 'should save AttachedFile with 2 attachments' do
    attachedfile = AttachedFile.new
    attachedfile.document = documents(:one)
    attachedfile.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attachedfile.my_notes.attach(io: File.open(file_fixture('hello2.txt')), filename: 'hello2.txt')
    expect(attachedfile.save).to be_truthy
  end

  it 'should create labels for author revisions' do
    document = documents(:new_submission)
    attachedfile = document.attached_files.first
    attachedfile.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attachedfile.save
    user = document.user

    attachedfile.create_label(user)
    expect(attachedfile.label).to eq('Original submission')
    expect(attachedfile.submitted_by_author).to be_truthy

    attachedfile = AttachedFile.new
    attachedfile.my_content.attach(io: File.open(file_fixture('hello2.txt')), filename: 'hello2.txt')
    document.attached_files << attachedfile
    attachedfile.create_label(user)
    expect(attachedfile.label).to eq('Revised submission')
    expect(attachedfile.submitted_by_author).to be_truthy

    document.create_event(Event.e_types[:sent_to_branch_1st])
    attachedfile.create_label(user)
    expect(attachedfile.label).to eq('author (author to first_reviewer)')
    expect(attachedfile.submitted_by_author).to be_truthy

    document.create_event(Event.e_types[:sent_to_committee])
    attachedfile.create_label(user)
    expect(attachedfile.label).to eq('author (author to editorial committee)')
    expect(attachedfile.submitted_by_author).to be_truthy

    document.create_event(Event.e_types[:sent_to_branch_final])
    attachedfile.create_label(user)
    expect(attachedfile.label).to eq('author (author to final reviewer)')
    expect(attachedfile.submitted_by_author).to be_truthy
  end

  it 'should create labels for reviewer revisions' do
    document = documents(:in_first_review)
    attachedfile = document.attached_files.first
    attachedfile.my_content.attach(io: File.open(file_fixture('hello.txt')), filename: 'hello.txt')
    attachedfile.save
    user = users(:reviewer)

    attachedfile.create_label(user)
    expect(attachedfile.label).to eq('reviewer (first_reviewer to author)')
    expect(attachedfile.submitted_by_author).to be_falsy

    document.create_event(Event.e_types[:sent_to_committee])
    user.add_role :chair_reviewer, document
    attachedfile.create_label(user)
    expect(attachedfile.label).to eq('reviewer (committee chair to author)')
    expect(attachedfile.submitted_by_author).to be_falsy

    document.create_event(Event.e_types[:sent_to_committee])
    user.remove_role :chair_reviewer, document
    user.add_role :member_reviewer, document
    attachedfile.create_label(user)
    expect(attachedfile.label).to eq('reviewer (committee member to author)')
    expect(attachedfile.submitted_by_author).to be_falsy

    document.create_event(Event.e_types[:sent_to_branch_final])
    user.remove_role :member_reviewer, document
    user.add_role :branch_final, document
    attachedfile.create_label(user)
    expect(attachedfile.label).to eq('reviewer (final reviewer to author)')
    expect(attachedfile.submitted_by_author).to be_falsy
  end
end
