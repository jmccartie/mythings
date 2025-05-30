class CreateTasks < ActiveRecord::Migration[8.0]
  def change
    create_table :tasks do |t|
      t.string :title
      t.text :notes
      t.date :due_date
      t.date :when_date
      t.datetime :completed_at
      t.integer :position
      t.references :area, null: false, foreign_key: true
      t.references :project, null: false, foreign_key: true

      t.timestamps
    end
  end
end
