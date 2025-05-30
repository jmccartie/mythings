class AddTrashedAtToTasks < ActiveRecord::Migration[8.0]
  def change
    add_column :tasks, :trashed_at, :datetime
  end
end
