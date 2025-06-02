class AddRecurringTaskToTasks < ActiveRecord::Migration[8.0]
  def change
    add_reference :tasks, :recurring_task, null: true, foreign_key: true
  end
end
