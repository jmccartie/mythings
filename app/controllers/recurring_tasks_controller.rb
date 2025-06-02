class RecurringTasksController < ApplicationController
  before_action :authenticate_user!
  before_action :set_recurring_task, only: [:show, :edit, :update, :destroy]
  
  def index
    @recurring_tasks = current_user.recurring_tasks.includes(:area).order(:created_at)
  end
  
  def show
    @generated_tasks = @recurring_task.tasks.includes(:area).order(:when_date)
    
    respond_to do |format|
      format.html # show.html.erb
      format.json { render json: @recurring_task }
    end
  end
  
  def new
    @recurring_task = current_user.recurring_tasks.build
  end
  
  def create
    @recurring_task = current_user.recurring_tasks.build(recurring_task_params)
    
    if @recurring_task.save
      # Generate the first task if it's not "after_completion" type
      if @recurring_task.recurring_type != 'after_completion'
        @recurring_task.generate_next_task!
      end
      
      render json: { 
        success: true, 
        message: 'Recurring task created successfully!',
        recurring_task: {
          id: @recurring_task.id,
          title: @recurring_task.title,
          description: @recurring_task.description
        }
      }
    else
      render json: { 
        success: false, 
        errors: @recurring_task.errors.full_messages 
      }, status: :unprocessable_entity
    end
  end
  
  def edit
  end
  
  def update
    if @recurring_task.update(recurring_task_params)
      respond_to do |format|
        format.html { redirect_to @recurring_task, notice: 'Recurring task updated successfully.' }
        format.json { 
          render json: { 
            success: true, 
            message: 'Recurring task updated successfully!',
            recurring_task: {
              id: @recurring_task.id,
              title: @recurring_task.title,
              description: @recurring_task.description
            }
          }
        }
      end
    else
      respond_to do |format|
        format.html { render :edit, status: :unprocessable_entity }
        format.json { 
          render json: { 
            success: false, 
            errors: @recurring_task.errors.full_messages 
          }, status: :unprocessable_entity
        }
      end
    end
  end
  
  def destroy
    @recurring_task.tasks.destroy_all
    @recurring_task.destroy
    redirect_to recurring_tasks_path, notice: 'Recurring task deleted successfully.'
  end
  
  private
  
  def set_recurring_task
    @recurring_task = current_user.recurring_tasks.find(params[:id])
  end
  
  def recurring_task_params
    params.require(:recurring_task).permit(
      :title, :notes, :area_id, :recurring_type, :interval,
      :day_of_week, :day_type, :day_of_week_value, :month,
      :start_date, :ends_type, :end_date, :after_count, :unit
    )
  end
end 