FactoryBot.define do
  factory :area do
    sequence(:name) { |n| "Area #{n}" }
    color { "#007AFF" }
    position { 1 }
    association :user
  end
end 