class AreasController < ApplicationController
  before_action :set_area, only: [:show, :edit, :update, :destroy]

  def show
    tasks = @area.tasks.active.includes(checklist_items: []).ordered
    @task_groups = group_tasks_by_area(tasks)
    @list_name = @area.name
    render 'tasks/list'
  end

  def new
    @area = current_user.areas.build
  end

  def create
    @area = current_user.areas.build(area_params)
    
    if @area.save
      redirect_to @area, notice: 'Area was successfully created.'
    else
      render :new, status: :unprocessable_entity
    end
  end

  def edit
  end

  def update
    if @area.update(area_params)
      redirect_to @area, notice: 'Area was successfully updated.'
    else
      render :edit, status: :unprocessable_entity
    end
  end

  def destroy
    @area.destroy
    redirect_to today_path, notice: 'Area was successfully deleted.'
  end

  private

  def set_area
    @area = current_user.areas.find(params[:id])
  end

  def area_params
    params.require(:area).permit(:name, :color)
  end

  def group_tasks_by_area(tasks)
    # Separate tasks with and without areas
    tasks_with_areas = tasks.select(&:area)
    tasks_without_areas = tasks.reject(&:area)
    
    # Group tasks with areas by area name
    grouped_with_areas = tasks_with_areas.group_by { |task| task.area.name }
    
    # Sort area groups alphabetically
    sorted_groups = {}
    
    # Add tasks without areas first (no header)
    if tasks_without_areas.any?
      sorted_groups[nil] = tasks_without_areas
    end
    
    # Add area groups alphabetically
    grouped_with_areas.sort.each do |area_name, area_tasks|
      sorted_groups[area_name] = area_tasks
    end
    
    sorted_groups
  end
end
