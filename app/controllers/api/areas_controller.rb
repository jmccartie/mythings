class Api::AreasController < Api::BaseController
  before_action :set_area, only: [:show, :update, :destroy]

  # GET /api/areas
  def index
    areas = current_user.areas.ordered
    render_success({
      areas: serialize_areas(areas),
      counts: sidebar_counts
    })
  end

  # GET /api/areas/:id
  def show
    render_success({ area: serialize_area(@area) })
  end

  # POST /api/areas
  def create
    @area = current_user.areas.build(area_params)
    @area.position = (current_user.areas.maximum(:position) || 0) + 1
    
    if @area.save
      render_success(
        { area: serialize_area(@area), counts: sidebar_counts },
        'Area created successfully!'
      )
    else
      render_error('Failed to create area', @area.errors.full_messages)
    end
  end

  # PATCH /api/areas/:id
  def update
    if @area.update(area_params)
      render_success(
        { area: serialize_area(@area), counts: sidebar_counts },
        'Area updated successfully!'
      )
    else
      render_error('Failed to update area', @area.errors.full_messages)
    end
  end

  # DELETE /api/areas/:id
  def destroy
    @area.destroy
    render_success(
      { counts: sidebar_counts },
      'Area deleted successfully!'
    )
  end

  # PATCH /api/areas/update_positions
  def update_positions
    positions = params[:positions] || []
    
    positions.each do |position_data|
      area = current_user.areas.find(position_data[:id])
      area.update!(position: position_data[:position])
    end
    
    render_success({}, 'Area positions updated!')
  end

  private

  def set_area
    @area = current_user.areas.find(params[:id])
  end

  def area_params
    # Handle both direct params and nested area params
    if params[:area].present?
      params.require(:area).permit(:name, :color)
    else
      params.permit(:name, :color)
    end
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

  def serialize_areas(areas)
    areas.map { |area| serialize_area(area) }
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