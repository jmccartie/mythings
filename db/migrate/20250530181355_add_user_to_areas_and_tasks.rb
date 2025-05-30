class AddUserToAreasAndTasks < ActiveRecord::Migration[8.0]
  def change
    # Add user_id columns as nullable first
    add_reference :areas, :user, null: true, foreign_key: true
    add_reference :tasks, :user, null: true, foreign_key: true
    
    # Create a default user for existing data if needed
    reversible do |dir|
      dir.up do
        if User.count == 0
          # Create a default user for existing data
          default_user = User.create!(
            email: 'admin@example.com',
            password: 'password123',
            password_confirmation: 'password123'
          )
          
          # Update existing areas and tasks to belong to this user
          Area.update_all(user_id: default_user.id)
          Task.update_all(user_id: default_user.id)
        end
        
        # Now make the columns non-nullable
        change_column_null :areas, :user_id, false
        change_column_null :tasks, :user_id, false
      end
    end
  end
end
