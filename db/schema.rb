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

ActiveRecord::Schema[8.0].define(version: 2025_06_02_231543) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "areas", force: :cascade do |t|
    t.string "name"
    t.string "color"
    t.integer "position"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["user_id"], name: "index_areas_on_user_id"
  end

  create_table "checklist_items", force: :cascade do |t|
    t.bigint "task_id", null: false
    t.text "content"
    t.boolean "completed", default: false, null: false
    t.integer "position", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["task_id", "position"], name: "index_checklist_items_on_task_id_and_position"
    t.index ["task_id"], name: "index_checklist_items_on_task_id"
  end

  create_table "recurring_tasks", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "title", null: false
    t.text "notes"
    t.bigint "area_id"
    t.string "recurring_type", null: false
    t.integer "interval", default: 1
    t.integer "day_of_week"
    t.string "day_type"
    t.string "day_of_week_value"
    t.integer "month"
    t.date "start_date"
    t.string "ends_type", default: "never"
    t.date "end_date"
    t.integer "after_count"
    t.string "unit"
    t.integer "occurrences_created", default: 0
    t.date "last_generated_date"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["area_id"], name: "index_recurring_tasks_on_area_id"
    t.index ["start_date"], name: "index_recurring_tasks_on_start_date"
    t.index ["user_id"], name: "index_recurring_tasks_on_user_id"
  end

  create_table "tasks", force: :cascade do |t|
    t.string "title"
    t.text "notes"
    t.date "due_date"
    t.date "when_date"
    t.datetime "completed_at"
    t.integer "position"
    t.bigint "area_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.datetime "trashed_at"
    t.bigint "user_id", null: false
    t.bigint "recurring_task_id"
    t.index ["area_id"], name: "index_tasks_on_area_id"
    t.index ["recurring_task_id"], name: "index_tasks_on_recurring_task_id"
    t.index ["user_id"], name: "index_tasks_on_user_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "email", default: "", null: false
    t.string "encrypted_password", default: "", null: false
    t.string "reset_password_token"
    t.datetime "reset_password_sent_at"
    t.datetime "remember_created_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "name"
    t.string "timezone", default: "UTC"
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true
  end

  add_foreign_key "areas", "users"
  add_foreign_key "checklist_items", "tasks"
  add_foreign_key "recurring_tasks", "areas"
  add_foreign_key "recurring_tasks", "users"
  add_foreign_key "tasks", "areas"
  add_foreign_key "tasks", "recurring_tasks"
  add_foreign_key "tasks", "users"
end
