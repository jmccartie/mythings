class TasksController < ApplicationController
  before_action :set_task, only: [:show, :edit, :update, :destroy, :complete, :incomplete, :move_to_trash, :restore]
  before_action :set_areas, only: [:new, :edit, :create, :update]

  def today
    tasks = current_user.tasks.active.today.includes(:area, checklist_items: []).ordered
    @task_groups = group_tasks_by_area(tasks)
    @list_name = "Today"
    render :list
  end

  def upcoming
    tasks = current_user.tasks.active.upcoming.includes(:area, checklist_items: []).ordered
    @task_groups = group_tasks_by_area(tasks)
    @list_name = "Upcoming"
    render :list
  end

  def anytime
    tasks = current_user.tasks.active.anytime.includes(:area, checklist_items: []).ordered
    @task_groups = group_tasks_by_area(tasks)
    @list_name = "Anytime"
    render :list
  end

  def someday
    tasks = current_user.tasks.active.someday.includes(:area, checklist_items: []).ordered
    @task_groups = group_tasks_by_area(tasks)
    @list_name = "Someday"
    render :list
  end

  def completed
    tasks = current_user.tasks.completed.includes(:area, checklist_items: []).order(completed_at: :desc)
    @task_groups = group_tasks_by_area(tasks)
    @list_name = "Completed"
    render :list
  end
  
  def logbook
    @task_groups = current_user.tasks.logbook_groups
    @total_completed = current_user.tasks.completed.count
  end
  
  def trash
    @tasks = current_user.tasks.trashed.includes(:area, checklist_items: []).order(trashed_at: :desc)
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
      respond_to do |format|
        format.html do
          redirect_path = determine_redirect_path(@task)
          redirect_to redirect_path, notice: 'Task was successfully created.'
        end
        format.json { render json: { status: 'success', task: @task }, status: :created }
        format.turbo_stream { head :ok }
      end
    else
      respond_to do |format|
        format.html do
          if params[:task].keys == ['title']
            redirect_back(fallback_location: root_path, alert: 'Please enter a task title.')
          else
            render :new, status: :unprocessable_entity
          end
        end
        format.json { render json: { status: 'error', errors: @task.errors }, status: :unprocessable_entity }
        format.turbo_stream { head :unprocessable_entity }
      end
    end
  end

  def edit
  end

  def update
    if @task.update(task_params)
      respond_to do |format|
        format.html do
          redirect_path = determine_redirect_path(@task)
          redirect_to redirect_path, notice: 'Task was successfully updated.'
        end
        format.json { render json: { status: 'success', task: @task }, status: :ok }
      end
    else
      respond_to do |format|
        format.html do
          redirect_back(fallback_location: root_path, alert: 'Unable to update task. Please check your input.')
        end
        format.json { render json: { status: 'error', errors: @task.errors }, status: :unprocessable_entity }
      end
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

  def update_positions
    positions_data = params[:positions]
    
    # Update all positions in a single transaction
    Task.transaction do
      positions_data.each do |position_data|
        task = current_user.tasks.find(position_data[:id])
        task.update_column(:position, position_data[:position])
      end
    end
    
    head :ok
  end

  def update_area
    @task = current_user.tasks.find(params[:id])
    area_id = params[:area_id].present? ? params[:area_id] : nil
    
    if @task.update(area_id: area_id)
      render json: { status: 'success', task: @task }
    else
      render json: { status: 'error', errors: @task.errors }, status: :unprocessable_entity
    end
  end

  private

  def set_task
    @task = current_user.tasks.find(params[:id])
  end

  def set_areas
    @areas = current_user.areas.ordered
  end

  def task_params
    params.require(:task).permit(:title, :notes, :due_date, :when_date, :area_id, 
                                  checklist_items_attributes: [:id, :content, :completed, :position, :_destroy])
  end
  
  def determine_redirect_path(task)
    return today_path if task.when_date == Date.current
    
    return upcoming_path if task.when_date.present? && task.when_date > Date.current
    
    return anytime_path if task.when_date.nil? && task.due_date.nil?
    
    return someday_path if task.when_date.present? && task.when_date > 1.month.from_now
    
    root_path
  end

  def group_tasks_by_area(tasks)
    # Separate tasks with and without areas
    tasks_with_areas = tasks.select(&:area)
    tasks_without_areas = tasks.reject(&:area)
    
    # Group tasks with areas by area name
    grouped_with_areas = tasks_with_areas.group_by { |task| task.area.name }
    
    # Sort area groups by area position (not alphabetically)
    sorted_groups = {}
    
    # Add tasks without areas first (no header)
    if tasks_without_areas.any?
      sorted_groups[nil] = tasks_without_areas
    end
    
    # Get areas in position order and add their task groups
    # Use @areas from load_sidebar_data to avoid duplicate query
    @areas.each do |area|
      if grouped_with_areas[area.name].present?
        sorted_groups[area.name] = grouped_with_areas[area.name]
      end
    end
    
    sorted_groups
  end
end
