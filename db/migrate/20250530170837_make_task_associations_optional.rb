class MakeTaskAssociationsOptional < ActiveRecord::Migration[8.0]
  def change
    change_column_null :tasks, :area_id, true
    change_column_null :tasks, :project_id, true
  end
end
