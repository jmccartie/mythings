class RemoveProjectsAndProjectIdFromTasks < ActiveRecord::Migration[8.0]
  def change
    # Remove project_id column from tasks
    remove_column :tasks, :project_id, :bigint
    
    # Drop the projects table entirely
    drop_table :projects do |t|
      t.string :name, null: false
      t.text :notes
      t.references :area, null: false, foreign_key: true
      t.integer :position, null: false
      t.datetime :completed_at
      t.timestamps
    end
  end
end
