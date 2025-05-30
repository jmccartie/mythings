class CreateProjects < ActiveRecord::Migration[8.0]
  def change
    create_table :projects do |t|
      t.string :name
      t.text :notes
      t.references :area, null: false, foreign_key: true
      t.integer :position
      t.datetime :completed_at

      t.timestamps
    end
  end
end
