FactoryBot.define do
  factory :recurring_task do
    sequence(:title) { |n| "Recurring Task #{n}" }
    notes { "Notes for recurring task" }
    recurring_type { "daily" }
    interval { 1 }
    start_date { Date.current }
    ends_type { "never" }
    occurrences_created { 0 }
    association :user
    
    trait :with_area do
      association :area
    end
    
    trait :daily do
      recurring_type { "daily" }
      interval { 1 }
      start_date { Date.current }
    end
    
    trait :weekly do
      recurring_type { "weekly" }
      interval { 1 }
      day_of_week { 1 } # Monday
      start_date { Date.current }
    end
    
    trait :monthly_day do
      recurring_type { "monthly" }
      interval { 1 }
      day_type { "15" }
      day_of_week_value { "day" }
      start_date { Date.current }
    end
    
    trait :monthly_weekday do
      recurring_type { "monthly" }
      interval { 1 }
      day_type { "1" } # First
      day_of_week_value { "1" } # Monday
      start_date { Date.current }
    end
    
    trait :yearly do
      recurring_type { "yearly" }
      interval { 1 }
      month { 2 } # March (0-indexed)
      day_type { "15" }
      day_of_week_value { "day" }
      start_date { Date.current }
    end
    
    trait :after_completion do
      recurring_type { "after_completion" }
      interval { 1 }
      unit { "week" }
      start_date { nil }
    end
    
    trait :ends_after_count do
      ends_type { "after" }
      after_count { 5 }
    end
    
    trait :ends_on_date do
      ends_type { "date" }
      end_date { 1.year.from_now.to_date }
    end
    
    trait :with_generated_tasks do
      after(:create) do |recurring_task|
        create_list(:task, 2, :with_recurring_task, recurring_task: recurring_task, user: recurring_task.user)
        recurring_task.update!(occurrences_created: 2, last_generated_date: Date.current)
      end
    end
  end
end 