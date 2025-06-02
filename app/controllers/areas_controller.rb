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

  def update_positions
    positions = params[:positions]
    
    Area.transaction do
      # First, set all positions to negative values to avoid uniqueness conflicts
      positions.each_with_index do |position_data, index|
        area = current_user.areas.find(position_data[:id])
        area.update_column(:position, -(index + 1))
      end
      
      # Then set the correct positive positions
      positions.each do |position_data|
        area = current_user.areas.find(position_data[:id])
        area.update_column(:position, position_data[:position])
      end
    end
    
    head :ok
  rescue ActiveRecord::RecordNotFound
    head :not_found
  rescue => e
    Rails.logger.error "Error updating area positions: #{e.message}"
    head :unprocessable_entity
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
    
    # Sort area groups by area position (not alphabetically)
    sorted_groups = {}
    
    # Add tasks without areas first (no header)
    if tasks_without_areas.any?
      sorted_groups[nil] = tasks_without_areas
    end
    
    # Get areas in position order and add their task groups
    current_user.areas.ordered.each do |area|
      if grouped_with_areas[area.name].present?
        sorted_groups[area.name] = grouped_with_areas[area.name]
      end
    end
    
    sorted_groups
  end
end
