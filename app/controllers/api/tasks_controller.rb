class Api::TasksController < Api::BaseController
  before_action :set_task, only: [:update, :destroy, :complete, :incomplete, :move_to_trash, :restore, :update_area]
  before_action :set_areas, only: [:create, :update]

  # GET /api/tasks/today
  def today
    tasks = current_user.tasks.active.today.includes(:area, checklist_items: []).ordered
    task_groups = group_tasks_by_area(tasks)
    
    render_success({
      task_groups: serialize_task_groups(task_groups),
      list_name: "Today",
      areas: serialize_areas,
      counts: sidebar_counts
    })
  end

  # GET /api/tasks/upcoming  
  def upcoming
    tasks = current_user.tasks.active.upcoming.includes(:area, checklist_items: []).ordered
    task_groups = group_tasks_by_area(tasks)
    
    render_success({
      task_groups: serialize_task_groups(task_groups),
      list_name: "Upcoming",
      areas: serialize_areas,
      counts: sidebar_counts
    })
  end

  # GET /api/tasks/anytime
  def anytime
    tasks = current_user.tasks.active.anytime.includes(:area, checklist_items: []).ordered
    task_groups = group_tasks_by_area(tasks)
    
    render_success({
      task_groups: serialize_task_groups(task_groups),
      list_name: "Anytime",
      areas: serialize_areas,
      counts: sidebar_counts
    })
  end

  # GET /api/tasks/someday
  def someday
    tasks = current_user.tasks.active.someday.includes(:area, checklist_items: []).ordered
    task_groups = group_tasks_by_area(tasks)
    
    render_success({
      task_groups: serialize_task_groups(task_groups),
      list_name: "Someday",
      areas: serialize_areas,
      counts: sidebar_counts
    })
  end

  # GET /api/tasks/completed
  def completed
    tasks = current_user.tasks.completed.includes(:area, checklist_items: []).ordered
    task_groups = group_tasks_by_area(tasks)
    
    render_success({
      task_groups: serialize_task_groups(task_groups),
      list_name: "Completed",
      areas: serialize_areas,
      counts: sidebar_counts
    })
  end

  # GET /api/tasks/trash
  def trash
    tasks = current_user.tasks.trashed.includes(:area, checklist_items: []).ordered
    task_groups = group_tasks_by_area(tasks)
    
    render_success({
      task_groups: serialize_task_groups(task_groups),
      list_name: "Trash",
      areas: serialize_areas,
      counts: sidebar_counts
    })
  end

  # GET /api/areas/:id/tasks
  def area_tasks
    area = current_user.areas.find(params[:id])
    tasks = area.tasks.active.includes(:area, checklist_items: []).ordered
    task_groups = group_tasks_by_area(tasks)
    
    render_success({
      task_groups: serialize_task_groups(task_groups),
      list_name: area.name,
      current_area: serialize_area(area),
      areas: serialize_areas,
      counts: sidebar_counts
    })
  end

  # POST /api/tasks
  def create
    @task = current_user.tasks.build(task_params)
    @task.position = (current_user.tasks.maximum(:position) || 0) + 1
    
    if @task.save
      render_success(
        { task: serialize_task(@task), counts: sidebar_counts },
        'Task created successfully!'
      )
    else
      render_error('Failed to create task', @task.errors.full_messages)
    end
  end

  # PATCH /api/tasks/:id
  def update
    if @task.update(task_params)
      render_success(
        { task: serialize_task(@task), counts: sidebar_counts },
        'Task updated successfully!'
      )
    else
      render_error('Failed to update task', @task.errors.full_messages)
    end
  end

  # DELETE /api/tasks/:id
  def destroy
    @task.destroy
    render_success(
      { counts: sidebar_counts },
      'Task deleted successfully!'
    )
  end

  # PATCH /api/tasks/:id/complete
  def complete
    @task.complete!
    render_success(
      { task: serialize_task(@task), counts: sidebar_counts },
      'Task completed!'
    )
  end

  # PATCH /api/tasks/:id/incomplete
  def incomplete
    @task.incomplete!
    render_success(
      { task: serialize_task(@task), counts: sidebar_counts },
      'Task marked as incomplete!'
    )
  end

  # PATCH /api/tasks/:id/move_to_trash
  def move_to_trash
    @task.move_to_trash!
    render_success(
      { counts: sidebar_counts },
      'Task moved to trash!'
    )
  end

  # PATCH /api/tasks/:id/restore
  def restore
    @task.restore!
    render_success(
      { task: serialize_task(@task), counts: sidebar_counts },
      'Task restored!'
    )
  end

  # PATCH /api/tasks/:id/update_area
  def update_area
    area_id = params[:area_id].present? ? params[:area_id] : nil
    @task.update!(area_id: area_id)
    
    render_success(
      { task: serialize_task(@task), counts: sidebar_counts },
      'Task area updated!'
    )
  end

  # PATCH /api/tasks/update_positions
  def update_positions
    positions = params[:task_positions] || []
    
    positions.each do |position_data|
      task = current_user.tasks.find(position_data[:id])
      task.update!(position: position_data[:position])
    end
    
    render_success({}, 'Task positions updated!')
  end

  # DELETE /api/tasks/empty_trash
  def empty_trash
    trashed_tasks = current_user.tasks.trashed
    count = trashed_tasks.count
    
    trashed_tasks.destroy_all
    
    render_success(
      { counts: sidebar_counts },
      "#{count} tasks permanently deleted from trash!"
    )
  end

  private

  def set_task
    @task = current_user.tasks.find(params[:id])
  end

  def set_areas
    @areas = current_user.areas.ordered
  end

  def task_params
    # Handle both direct params and nested task params
    if params[:task].present?
      params.require(:task).permit(:title, :notes, :when_date, :due_date, :area_id, 
                                    checklist_items_attributes: [:id, :content, :position, :_destroy])
    else
      params.permit(:title, :notes, :when_date, :due_date, :area_id)
    end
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
    areas = @areas || current_user.areas.ordered
    areas.each do |area|
      if grouped_with_areas[area.name].present?
        sorted_groups[area.name] = grouped_with_areas[area.name]
      end
    end
    
    sorted_groups
  end

  def serialize_task_groups(task_groups)
    task_groups.transform_values do |tasks|
      tasks.map { |task| serialize_task(task) }
    end
  end

  def serialize_task(task)
    {
      id: task.id,
      title: task.title,
      notes: task.notes,
      when_date: task.when_date,
      due_date: task.due_date,
      completed_at: task.completed_at,
      completed: task.completed?,
      trashed_at: task.trashed_at,
      trashed: task.trashed?,
      position: task.position,
      area_id: task.area_id,
      area: task.area ? serialize_area(task.area) : nil,
      checklist_items: task.checklist_items.map { |item| serialize_checklist_item(item) }
    }
  end

  def serialize_area(area)
    {
      id: area.id,
      name: area.name,
      color: area.color,
      position: area.position,
      active_tasks_count: area.active_tasks_count
    }
  end

  def serialize_areas
    current_user.areas.ordered.map { |area| serialize_area(area) }
  end

  def serialize_checklist_item(item)
    {
      id: item.id,
      content: item.content,
      completed: item.completed,
      position: item.position
    }
  end

  def sidebar_counts
    {
      today: current_user.tasks.active.today.count,
      upcoming: current_user.tasks.active.upcoming.count,
      anytime: current_user.tasks.active.anytime.count,
      someday: current_user.tasks.active.someday.count,
      overdue: current_user.tasks.overdue.count,
      completed: current_user.tasks.completed.count,
      trash: current_user.tasks.trashed.count,
      recurring_tasks: current_user.recurring_tasks.count
    }
  end
end 