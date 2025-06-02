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
    devise_parameter_sanitizer.permit(:sign_up, keys: [:name, :timezone])
    devise_parameter_sanitizer.permit(:account_update, keys: [:name, :timezone])
  end
  
  def load_sidebar_data
    return unless user_signed_in?
    return if request.format.json? # Skip for JSON/API requests
    
    # Load areas with preloaded active task counts to avoid N+1 queries
    @areas = current_user.areas
      .includes(:tasks)
      .select('areas.*, (SELECT COUNT(*) FROM tasks WHERE tasks.area_id = areas.id AND tasks.trashed_at IS NULL AND tasks.completed_at IS NULL) as active_tasks_count')
      .ordered
    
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
