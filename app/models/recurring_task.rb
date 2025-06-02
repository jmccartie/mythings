class RecurringTask < ApplicationRecord
  belongs_to :user
  belongs_to :area, optional: true
  has_many :tasks, dependent: :destroy
  
  validates :title, presence: true
  validates :recurring_type, presence: true, inclusion: { in: %w[after_completion daily weekly monthly yearly] }
  validates :interval, presence: true, numericality: { greater_than: 0 }
  validates :ends_type, inclusion: { in: %w[never date after] }
  validates :end_date, presence: true, if: -> { ends_type == 'date' }
  validates :after_count, presence: true, numericality: { greater_than: 0 }, if: -> { ends_type == 'after' }
  validates :start_date, presence: true, unless: -> { recurring_type == 'after_completion' }
  validates :day_of_week, presence: true, inclusion: { in: 0..6 }, if: -> { recurring_type == 'weekly' }
  validates :month, presence: true, inclusion: { in: 0..11 }, if: -> { recurring_type == 'yearly' }
  validates :unit, presence: true, inclusion: { in: %w[day week month year] }, if: -> { recurring_type == 'after_completion' }
  
  def description
    case recurring_type
    when 'after_completion'
      "#{interval} #{unit}#{'s' if interval > 1} after completion"
    when 'daily'
      "Every #{interval == 1 ? '' : "#{interval} "}day#{'s' if interval > 1}"
    when 'weekly'
      day_name = Date::DAYNAMES[day_of_week]
      "Every #{interval == 1 ? '' : "#{interval} "}week#{'s' if interval > 1} on #{day_name}"
    when 'monthly'
      if day_of_week_value == 'day'
        "Every #{interval == 1 ? '' : "#{interval} "}month#{'s' if interval > 1} on the #{ordinalize(day_type)}"
      else
        day_name = Date::DAYNAMES[day_of_week_value.to_i]
        "Every #{interval == 1 ? '' : "#{interval} "}month#{'s' if interval > 1} on the #{ordinalize(day_type)} #{day_name}"
      end
    when 'yearly'
      month_name = Date::MONTHNAMES[month + 1]
      if day_of_week_value == 'day'
        "Every #{interval == 1 ? '' : "#{interval} "}year#{'s' if interval > 1} on the #{ordinalize(day_type)} in #{month_name}"
      else
        day_name = Date::DAYNAMES[day_of_week_value.to_i]
        "Every #{interval == 1 ? '' : "#{interval} "}year#{'s' if interval > 1} on the #{ordinalize(day_type)} #{day_name} in #{month_name}"
      end
    end
  end
  
  def should_end?
    return false if ends_type == 'never'
    
    case ends_type
    when 'date'
      Date.current > end_date
    when 'after'
      occurrences_created >= after_count
    else
      false
    end
  end
  
  def next_occurrence_date(from_date = nil)
    return nil if should_end?
    
    # For the first task generation, use start_date directly
    # For subsequent tasks, use last_generated_date + interval
    if from_date
      base_date = from_date
    elsif last_generated_date.nil?
      # First task generation - use start_date as the target date
      base_date = start_date || Date.current
    else
      # Subsequent task generation - calculate from last generated date
      base_date = last_generated_date
    end
    
    case recurring_type
    when 'after_completion'
      # For after completion, we calculate from the completion date of the last task
      last_task = tasks.completed.order(:completed_at).last
      return nil unless last_task&.completed_at
      
      case unit
      when 'day'
        last_task.completed_at.to_date + interval.days
      when 'week'
        last_task.completed_at.to_date + interval.weeks
      when 'month'
        last_task.completed_at.to_date + interval.months
      when 'year'
        last_task.completed_at.to_date + interval.years
      end
    when 'daily'
      if last_generated_date.nil?
        base_date
      else
        base_date + interval.days
      end
    when 'weekly'
      if last_generated_date.nil?
        # For first task, adjust start_date to the correct day of week if needed
        days_until_target = (day_of_week - base_date.wday) % 7
        base_date + days_until_target.days
      else
        next_date = base_date + interval.weeks
        # Adjust to the correct day of week
        days_until_target = (day_of_week - next_date.wday) % 7
        next_date + days_until_target.days
      end
    when 'monthly'
      if day_of_week_value == 'day'
        # Specific day of month (e.g., 15th)
        if last_generated_date.nil?
          # First task - use the day_type in the start_date's month/year
          begin
            Date.new(base_date.year, base_date.month, day_type.to_i)
          rescue Date::Error
            # Handle invalid dates (e.g., Feb 31st)
            Date.new(base_date.year, base_date.month, -1) # Last day of month
          end
        else
          # Subsequent tasks - add interval months
          next_month = base_date + interval.months
          begin
            Date.new(next_month.year, next_month.month, day_type.to_i)
          rescue Date::Error
            # Handle invalid dates (e.g., Feb 31st)
            Date.new(next_month.year, next_month.month, -1) # Last day of month
          end
        end
      else
        # Specific day of week in month (e.g., 2nd Monday)
        if last_generated_date.nil?
          # First task
          find_nth_weekday(base_date.year, base_date.month, day_of_week_value.to_i, day_type.to_i)
        else
          # Subsequent tasks
          next_month = base_date + interval.months
          find_nth_weekday(next_month.year, next_month.month, day_of_week_value.to_i, day_type.to_i)
        end
      end
    when 'yearly'
      if day_of_week_value == 'day'
        # Specific day of year (e.g., March 15th)
        if last_generated_date.nil?
          # First task
          begin
            Date.new(base_date.year, month + 1, day_type.to_i)
          rescue Date::Error
            # Handle invalid dates (e.g., Feb 29th in non-leap year)
            Date.new(base_date.year, month + 1, -1) # Last day of month
          end
        else
          # Subsequent tasks
          next_year = base_date + interval.years
          begin
            Date.new(next_year.year, month + 1, day_type.to_i)
          rescue Date::Error
            # Handle invalid dates (e.g., Feb 29th in non-leap year)
            Date.new(next_year.year, month + 1, -1) # Last day of month
          end
        end
      else
        # Specific day of week in month of year (e.g., 2nd Monday in March)
        if last_generated_date.nil?
          # First task
          find_nth_weekday(base_date.year, month + 1, day_of_week_value.to_i, day_type.to_i)
        else
          # Subsequent tasks
          next_year = base_date + interval.years
          find_nth_weekday(next_year.year, month + 1, day_of_week_value.to_i, day_type.to_i)
        end
      end
    end
  end
  
  def generate_next_task!
    return nil if should_end?
    
    next_date = next_occurrence_date
    return nil unless next_date
    
    task = tasks.create!(
      user: user,
      area: area,
      title: title,
      notes: notes,
      when_date: next_date,
      position: (user.tasks.maximum(:position) || 0) + 1
    )
    
    update!(
      occurrences_created: occurrences_created + 1,
      last_generated_date: next_date
    )
    
    task
  end
  
  private
  
  def ordinalize(number)
    case number.to_i
    when 1 then '1st'
    when 2 then '2nd'
    when 3 then '3rd'
    when 4..20 then "#{number}th"
    when 21 then '21st'
    when 22 then '22nd'
    when 23 then '23rd'
    when 24..30 then "#{number}th"
    when 31 then '31st'
    else "#{number}th"
    end
  end
  
  def find_nth_weekday(year, month, weekday, nth)
    # Find the nth occurrence of weekday in the given month/year
    # weekday: 0=Sunday, 1=Monday, etc.
    # nth: 1=first, 2=second, etc.
    
    first_day = Date.new(year, month, 1)
    first_weekday = first_day.wday
    
    # Calculate the date of the first occurrence of the target weekday
    days_to_add = (weekday - first_weekday) % 7
    first_occurrence = first_day + days_to_add.days
    
    # Add weeks to get to the nth occurrence
    target_date = first_occurrence + ((nth - 1) * 7).days
    
    # Make sure we're still in the same month
    if target_date.month == month
      target_date
    else
      # If we've gone past the month, return the last occurrence
      target_date - 7.days
    end
  end
end 