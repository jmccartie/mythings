class RemoveActiveFromRecurringTasks < ActiveRecord::Migration[8.0]
  def change
    remove_column :recurring_tasks, :active, :boolean
  end
end
