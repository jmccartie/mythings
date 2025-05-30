class HomeController < ApplicationController
  def index
    @today_tasks = current_user.tasks.active.today.includes(:area).ordered
    @upcoming_tasks = current_user.tasks.active.upcoming.includes(:area).ordered
    @anytime_tasks = current_user.tasks.active.anytime.includes(:area).ordered
    @someday_tasks = current_user.tasks.active.someday.includes(:area).ordered
    @overdue_tasks = current_user.tasks.overdue.includes(:area).ordered
  end
end
