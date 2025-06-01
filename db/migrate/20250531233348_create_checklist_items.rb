class CreateChecklistItems < ActiveRecord::Migration[8.0]
  def change
    create_table :checklist_items do |t|
      t.references :task, null: false, foreign_key: true
      t.text :content
      t.boolean :completed, default: false, null: false
      t.integer :position, null: false

      t.timestamps
    end
    
    add_index :checklist_items, [:task_id, :position]
  end
end
