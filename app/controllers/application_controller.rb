class ApplicationController < ActionController::Base
  # Only allow modern browsers supporting webp images, web push, badges, import maps, CSS nesting, and CSS :has.
  allow_browser versions: :modern
  
  # Use devise layout for Devise controllers
  layout :layout_by_resource
  
  # Require authentication for all actions
  before_action :authenticate_user!
  before_action :configure_permitted_parameters, if: :devise_controller?
  before_action :load_sidebar_data
  
  private
  
  def layout_by_resource
    if devise_controller?
      'devise'
    else
      'application'
    end
  end
  
  def configure_permitted_parameters
    devise_parameter_sanitizer.permit(:sign_up, keys: [:name])
    devise_parameter_sanitizer.permit(:account_update, keys: [:name])
  end
  
  def load_sidebar_data
    return unless user_signed_in?
    return if request.format.json? # Skip for JSON/API requests
    
    @areas = current_user.areas.includes(:tasks).ordered
    @today_count = current_user.tasks.active.today.count
    @upcoming_count = current_user.tasks.active.upcoming.count
    @anytime_count = current_user.tasks.active.anytime.count
    @someday_count = current_user.tasks.active.someday.count
    @overdue_count = current_user.tasks.overdue.count
    @completed_count = current_user.tasks.completed.count
    @trash_count = current_user.tasks.trashed.count
    @recurring_tasks_count = current_user.recurring_tasks.count
  end
end
