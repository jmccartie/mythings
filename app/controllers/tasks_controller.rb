class TasksController < ApplicationController
  before_action :set_task, only: [:show, :edit, :update, :destroy, :complete, :incomplete, :move_to_trash, :restore]
  before_action :set_areas, only: [:new, :edit, :create, :update]

  def index
    @tasks = current_user.tasks.active.includes(:area).ordered
  end

  def today
    @tasks = current_user.tasks.active.today.includes(:area).ordered
    @list_name = "Today"
    render :list
  end

  def upcoming
    @tasks = current_user.tasks.active.upcoming.includes(:area).ordered
    @list_name = "Upcoming"
    render :list
  end

  def anytime
    @tasks = current_user.tasks.active.anytime.includes(:area).ordered
    @list_name = "Anytime"
    render :list
  end

  def someday
    @tasks = current_user.tasks.active.someday.includes(:area).ordered
    @list_name = "Someday"
    render :list
  end

  def completed
    @tasks = current_user.tasks.completed.includes(:area).order(completed_at: :desc)
    @list_name = "Completed"
    render :list
  end
  
  def logbook
    @task_groups = current_user.tasks.logbook_groups
    @total_completed = current_user.tasks.completed.count
  end
  
  def trash
    @tasks = current_user.tasks.trashed.includes(:area).order(trashed_at: :desc)
    @list_name = "Trash"
    render :list
  end

  def empty_trash
    trashed_count = current_user.tasks.trashed.count
    current_user.tasks.trashed.destroy_all
    redirect_to trash_path, notice: "#{trashed_count} task#{'s' if trashed_count != 1} permanently deleted."
  end

  def show
  end

  def new
    @task = current_user.tasks.build
    @task.when_date = Date.current
    @task.area_id = params[:area_id] if params[:area_id]
  end

  def create
    @task = current_user.tasks.build(task_params)
    
    if @task.save
      redirect_path = determine_redirect_path(@task)
      redirect_to redirect_path, notice: 'Task was successfully created.'
    else
      if params[:task].keys == ['title']
        redirect_back(fallback_location: root_path, alert: 'Please enter a task title.')
      else
        render :new, status: :unprocessable_entity
      end
    end
  end

  def edit
  end

  def update
    if @task.update(task_params)
      redirect_path = determine_redirect_path(@task)
      redirect_to redirect_path, notice: 'Task was successfully updated.'
    else
      redirect_back(fallback_location: root_path, alert: 'Unable to update task. Please check your input.')
    end
  end

  def destroy
    @task.destroy
    redirect_to root_path, notice: 'Task was permanently deleted.'
  end
  
  def move_to_trash
    @task.trash!
    redirect_back(fallback_location: root_path, notice: 'Task moved to trash.')
  end
  
  def restore
    @task.restore!
    redirect_back(fallback_location: root_path, notice: 'Task restored from trash.')
  end

  def complete
    @task.complete!
    redirect_back(fallback_location: root_path)
  end

  def incomplete
    @task.incomplete!
    redirect_back(fallback_location: root_path)
  end

  def update_position
    @task = current_user.tasks.find(params[:id])
    
    # Parse JSON body if present
    if request.content_type == 'application/json'
      body = JSON.parse(request.body.read)
      new_position = body['position'].to_i
      context = body['context']
    else
      new_position = params[:position].to_i
      context = params[:context]
    end
    
    # Get all tasks in the same context (same list/area)
    tasks = case context
    when 'today'
      current_user.tasks.active.today
    when 'upcoming'
      current_user.tasks.active.upcoming
    when 'anytime'
      current_user.tasks.active.anytime
    when 'someday'
      current_user.tasks.active.someday
    when 'area'
      current_user.tasks.active.where(area_id: params[:area_id])
    else
      current_user.tasks.active
    end
    
    # Reorder tasks
    tasks = tasks.order(:position).to_a
    tasks.delete(@task)
    tasks.insert(new_position, @task)
    
    # Update positions
    tasks.each_with_index do |task, index|
      task.update_column(:position, index + 1)
    end
    
    head :ok
  end

  private

  def set_task
    @task = current_user.tasks.find(params[:id])
  end

  def set_areas
    @areas = current_user.areas.ordered
  end

  def task_params
    params.require(:task).permit(:title, :notes, :due_date, :when_date, :area_id)
  end
  
  def determine_redirect_path(task)
    return today_path if task.when_date == Date.current
    
    return upcoming_path if task.when_date.present? && task.when_date > Date.current
    
    return anytime_path if task.when_date.nil? && task.due_date.nil?
    
    return someday_path if task.when_date.present? && task.when_date > 1.month.from_now
    
    root_path
  end
end
