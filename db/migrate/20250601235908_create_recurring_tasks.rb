class CreateRecurringTasks < ActiveRecord::Migration[8.0]
  def change
    create_table :recurring_tasks do |t|
      t.references :user, null: false, foreign_key: true
      t.string :title, null: false
      t.text :notes
      t.references :area, null: true, foreign_key: true
      t.string :recurring_type, null: false
      t.integer :interval, default: 1
      t.integer :day_of_week
      t.string :day_type
      t.string :day_of_week_value
      t.integer :month
      t.date :start_date
      t.string :ends_type, default: 'never'
      t.date :end_date
      t.integer :after_count
      t.string :unit
      t.boolean :active, default: true
      t.integer :occurrences_created, default: 0
      t.date :last_generated_date

      t.timestamps
    end
    
    add_index :recurring_tasks, [:user_id, :active]
    add_index :recurring_tasks, :start_date
  end
end
