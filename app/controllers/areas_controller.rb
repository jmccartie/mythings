class AreasController < ApplicationController
  before_action :set_area, only: [:show, :edit, :update, :destroy]

  def index
    @areas = current_user.areas.ordered
  end

  def show
    @tasks = @area.tasks.active.ordered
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
    redirect_to areas_path, notice: 'Area was successfully deleted.'
  end

  private

  def set_area
    @area = current_user.areas.find(params[:id])
  end

  def area_params
    params.require(:area).permit(:name, :color)
  end
end
