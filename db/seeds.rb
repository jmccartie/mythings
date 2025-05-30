# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).
#
# Example:
#
#   ["Action", "Comedy", "Drama", "Horror"].each do |genre_name|
#     MovieGenre.find_or_create_by!(name: genre_name)
#   end

# Clear existing data
Task.destroy_all
Project.destroy_all
Area.destroy_all

# Create Areas
work_area = Area.create!(
  name: "Work",
  color: "#007AFF",
  position: 1
)

personal_area = Area.create!(
  name: "Personal",
  color: "#34C759",
  position: 2
)

# Create Projects
website_project = Project.create!(
  name: "Website Redesign",
  notes: "Complete overhaul of company website",
  area: work_area,
  position: 1
)

vacation_project = Project.create!(
  name: "Summer Vacation",
  notes: "Plan and book summer vacation to Europe",
  area: personal_area,
  position: 1
)

# Create Tasks
# Today tasks
Task.create!(
  title: "Review design mockups",
  notes: "Check the latest designs from the design team",
  when_date: Date.current,
  area: work_area,
  project: website_project,
  position: 1
)

Task.create!(
  title: "Call dentist for appointment",
  when_date: Date.current,
  area: personal_area,
  position: 1
)

# Upcoming tasks
Task.create!(
  title: "Book flights to Paris",
  when_date: Date.current + 3.days,
  due_date: Date.current + 1.week,
  area: personal_area,
  project: vacation_project,
  position: 1
)

Task.create!(
  title: "Prepare presentation for client meeting",
  when_date: Date.current + 2.days,
  area: work_area,
  position: 1
)

# Anytime tasks
Task.create!(
  title: "Update LinkedIn profile",
  area: work_area,
  position: 1
)

Task.create!(
  title: "Organize photo library",
  area: personal_area,
  position: 1
)

# Someday tasks
Task.create!(
  title: "Learn Spanish",
  when_date: Date.current + 2.months,
  area: personal_area,
  position: 1
)

Task.create!(
  title: "Research new project management tools",
  due_date: Date.current + 6.weeks,
  area: work_area,
  position: 1
)

# Completed tasks
completed_task = Task.create!(
  title: "Set up development environment",
  area: work_area,
  project: website_project,
  position: 1
)
completed_task.complete!

puts "Created #{Area.count} areas, #{Project.count} projects, and #{Task.count} tasks"
