FactoryBot.define do
  factory :checklist_item do
    content { "Sample checklist item" }
    position { 1 }
    completed { false }
    
    association :task
    
    trait :completed do
      completed { true }
    end
    
    trait :active do
      completed { false }
    end
  end
end 