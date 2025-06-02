namespace :recurring_tasks do
  desc "Generate new tasks from recurring tasks"
  task generate: :environment do
    puts "Starting recurring task generation at #{Time.current}"
    
    generated_count = 0
    error_count = 0
    
    # Find all recurring tasks that might need new tasks generated
    RecurringTask.includes(:user, :area, :tasks).find_each do |recurring_task|
      begin
        # Skip if this recurring task has reached its end condition
        next if recurring_task.should_end?
        
        # Get the current date in the user's timezone
        user_current_date = recurring_task.user.current_date_in_timezone
        
        # For "after_completion" type, only generate if the last task is completed
        if recurring_task.recurring_type == 'after_completion'
          last_task = recurring_task.tasks.order(:created_at).last
          next unless last_task&.completed_at
          
          # Check if we need to generate a new task
          next_date = recurring_task.next_occurrence_date
          next unless next_date
          
          # Only generate if the next date is today or in the past (in user's timezone)
          if next_date <= user_current_date
            task = recurring_task.generate_next_task!
            if task
              generated_count += 1
              puts "Generated task '#{task.title}' for #{task.when_date} (after completion) - User: #{recurring_task.user.email} (#{recurring_task.user.timezone})"
            end
          end
        else
          # For scheduled recurring tasks (daily, weekly, monthly, yearly)
          next_date = recurring_task.next_occurrence_date
          next unless next_date
          
          # Only generate if the next date is today or in the past (in user's timezone), and we haven't already generated a task for this date
          if next_date <= user_current_date
            # Check if we already have a task for this date
            existing_task = recurring_task.tasks.where(when_date: next_date).first
            unless existing_task
              task = recurring_task.generate_next_task!
              if task
                generated_count += 1
                puts "Generated task '#{task.title}' for #{task.when_date} (#{recurring_task.recurring_type}) - User: #{recurring_task.user.email} (#{recurring_task.user.timezone})"
              end
            end
          end
        end
        
      rescue => e
        error_count += 1
        puts "Error processing recurring task #{recurring_task.id} (#{recurring_task.title}) for user #{recurring_task.user.email}: #{e.message}"
        Rails.logger.error "Recurring task generation error: #{e.message}\n#{e.backtrace.join("\n")}"
      end
    end
    
    puts "Recurring task generation completed at #{Time.current}"
    puts "Generated #{generated_count} new tasks"
    puts "Encountered #{error_count} errors" if error_count > 0
  end
  
  desc "Show status of all recurring tasks"
  task status: :environment do
    puts "Recurring Tasks Status Report"
    puts "=" * 50
    
    RecurringTask.includes(:user, :tasks).find_each do |rt|
      user_current_date = rt.user.current_date_in_timezone
      
      puts "\nRecurring Task: #{rt.title} (ID: #{rt.id})"
      puts "  User: #{rt.user.email} (#{rt.user.timezone})"
      puts "  User's current date: #{user_current_date}"
      puts "  Type: #{rt.recurring_type}"
      puts "  Description: #{rt.description}"
      puts "  Should end?: #{rt.should_end?}"
      puts "  Tasks generated: #{rt.occurrences_created}"
      puts "  Last generated: #{rt.last_generated_date || 'Never'}"
      
      if rt.should_end?
        puts "  Status: ENDED"
      else
        next_date = rt.next_occurrence_date
        if next_date
          puts "  Next occurrence: #{next_date}"
          puts "  Status: #{next_date <= user_current_date ? 'READY TO GENERATE' : 'SCHEDULED'}"
        else
          puts "  Next occurrence: None"
          puts "  Status: WAITING (after completion type)"
        end
      end
    end
  end
end 