FactoryBot.define do
  factory :task do
    sequence(:title) { |n| "Task #{n}" }
    notes { "Some notes about the task" }
    position { 1 }
    association :user
    
    trait :with_area do
      association :area
    end
    
    trait :completed do
      completed_at { Time.current }
    end
    
    trait :trashed do
      trashed_at { Time.current }
    end
    
    trait :today do
      when_date { Date.current }
    end
    
    trait :upcoming do
      when_date { 1.week.from_now.to_date }
    end
    
    trait :someday do
      when_date { nil }
      due_date { nil }
    end
    
    trait :overdue do
      due_date { 1.week.ago.to_date }
    end
    
    trait :with_recurring_task do
      association :recurring_task
    end
  end
end 