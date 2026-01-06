# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[7.0].define(version: 2025_02_26_195520) do
  create_table "active_storage_attachments", charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.string "name", null: false
    t.string "record_type", null: false
    t.bigint "record_id", null: false
    t.bigint "blob_id", null: false
    t.datetime "created_at", precision: nil, null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.string "key", null: false
    t.string "filename", null: false
    t.string "content_type"
    t.text "metadata"
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.datetime "created_at", precision: nil, null: false
    t.string "service_name", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "attached_files", charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.string "label"
    t.bigint "document_id"
    t.datetime "created_at", precision: nil, null: false
    t.datetime "updated_at", precision: nil, null: false
    t.boolean "submitted_by_author", default: false
    t.index ["document_id"], name: "index_attached_files_on_document_id"
  end

  create_table "authors", charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.bigint "document_id"
    t.string "name"
    t.string "affiliation"
    t.string "extension"
    t.string "email"
    t.datetime "created_at", precision: nil, null: false
    t.datetime "updated_at", precision: nil, null: false
    t.index ["document_id"], name: "index_authors_on_document_id"
  end

  create_table "documents", charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.string "title"
    t.string "wbs"
    t.string "subject_category"
    t.string "other"
    t.string "document_type"
    t.string "conference_name"
    t.string "conference_location"
    t.string "presenter"
    t.string "availability"
    t.integer "status"
    t.text "notes"
    t.date "date_due"
    t.datetime "date_to_first", precision: nil
    t.datetime "date_first_to_author", precision: nil
    t.datetime "date_to_committee", precision: nil
    t.datetime "date_committee_to_author", precision: nil
    t.datetime "date_final_review_complete", precision: nil
    t.datetime "date_to_branch", precision: nil
    t.datetime "date_final_to_author", precision: nil
    t.date "date_NF1676_to_STRIVES"
    t.datetime "created_at", precision: nil, null: false
    t.datetime "updated_at", precision: nil, null: false
    t.datetime "date_to_final", precision: nil
    t.integer "strives_entry_by", default: 0
    t.boolean "submitted_to_strives", default: false
    t.date "date_conference"
    t.datetime "date_submitted_to_first", precision: nil
    t.bigint "user_id"
    t.string "other_doc_type"
    t.integer "subject"
    t.integer "category"
    t.integer "subject_id"
    t.index ["user_id"], name: "index_documents_on_user_id"
  end

  create_table "events", charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.integer "e_type"
    t.datetime "time_stamp"
    t.bigint "document_id"
    t.index ["document_id"], name: "index_events_on_document_id"
  end

  create_table "groups", charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.string "name"
    t.integer "subject_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "managers", charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "group_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["group_id"], name: "index_managers_on_group_id"
    t.index ["user_id"], name: "index_managers_on_user_id"
  end

  create_table "roles", charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.string "name"
    t.string "resource_type"
    t.bigint "resource_id"
    t.datetime "created_at", precision: nil, null: false
    t.datetime "updated_at", precision: nil, null: false
    t.index ["name", "resource_type", "resource_id"], name: "index_roles_on_name_and_resource_type_and_resource_id"
    t.index ["name"], name: "index_roles_on_name"
    t.index ["resource_type", "resource_id"], name: "index_roles_on_resource_type_and_resource_id"
  end

  create_table "subjects", charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.string "name"
    t.integer "sort"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "users", charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.string "email", default: "", null: false
    t.string "encrypted_password", default: "", null: false
    t.string "reset_password_token"
    t.datetime "reset_password_sent_at", precision: nil
    t.datetime "remember_created_at", precision: nil
    t.integer "sign_in_count", default: 0, null: false
    t.datetime "current_sign_in_at", precision: nil
    t.datetime "last_sign_in_at", precision: nil
    t.string "current_sign_in_ip"
    t.string "last_sign_in_ip"
    t.datetime "created_at", precision: nil, null: false
    t.datetime "updated_at", precision: nil, null: false
    t.string "name"
    t.boolean "admin", default: false
    t.string "invitation_token"
    t.datetime "invitation_created_at", precision: nil
    t.datetime "invitation_sent_at", precision: nil
    t.datetime "invitation_accepted_at", precision: nil
    t.integer "invitation_limit"
    t.string "invited_by_type"
    t.bigint "invited_by_id"
    t.integer "invitations_count", default: 0
    t.boolean "management", default: false
    t.boolean "r_management", default: false
    t.boolean "m_management", default: false
    t.boolean "c_management", default: false
    t.boolean "branch_admin", default: false
    t.string "org"
    t.string "phone"
    t.string "affiliation"
    t.datetime "last_seen"
    t.boolean "mgmt"
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["invitation_token"], name: "index_users_on_invitation_token", unique: true
    t.index ["invitations_count"], name: "index_users_on_invitations_count"
    t.index ["invited_by_id"], name: "index_users_on_invited_by_id"
    t.index ["invited_by_type", "invited_by_id"], name: "index_users_on_invited_by_type_and_invited_by_id"
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true
  end

  create_table "users_roles", id: false, charset: "latin1", collation: "latin1_swedish_ci", force: :cascade do |t|
    t.bigint "user_id"
    t.bigint "role_id"
    t.index ["role_id"], name: "index_users_roles_on_role_id"
    t.index ["user_id", "role_id"], name: "index_users_roles_on_user_id_and_role_id"
    t.index ["user_id"], name: "index_users_roles_on_user_id"
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "managers", "groups"
  add_foreign_key "managers", "users"
end
