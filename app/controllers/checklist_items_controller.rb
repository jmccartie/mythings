class ChecklistItemsController < ApplicationController
  before_action :set_task
  before_action :set_checklist_item, only: [:update, :destroy, :complete, :incomplete, :update_position]

  def create
    @checklist_item = @task.checklist_items.build(checklist_item_params)
    
    if @checklist_item.save
      respond_to do |format|
        format.json { render json: { status: 'success', checklist_item: @checklist_item }, status: :created }
        format.html { redirect_back(fallback_location: root_path) }
      end
    else
      respond_to do |format|
        format.json { render json: { status: 'error', errors: @checklist_item.errors }, status: :unprocessable_entity }
        format.html { redirect_back(fallback_location: root_path, alert: 'Unable to create checklist item.') }
      end
    end
  end

  def update
    if @checklist_item.update(checklist_item_params)
      respond_to do |format|
        format.json { render json: { status: 'success', checklist_item: @checklist_item } }
        format.html { redirect_back(fallback_location: root_path) }
      end
    else
      respond_to do |format|
        format.json { render json: { status: 'error', errors: @checklist_item.errors }, status: :unprocessable_entity }
        format.html { redirect_back(fallback_location: root_path, alert: 'Unable to update checklist item.') }
      end
    end
  end

  def destroy
    @checklist_item.destroy
    respond_to do |format|
      format.json { render json: { status: 'success' } }
      format.html { redirect_back(fallback_location: root_path) }
    end
  end

  def complete
    @checklist_item.complete!
    respond_to do |format|
      format.json { render json: { status: 'success', checklist_item: @checklist_item } }
      format.html { redirect_back(fallback_location: root_path) }
    end
  end

  def incomplete
    @checklist_item.incomplete!
    respond_to do |format|
      format.json { render json: { status: 'success', checklist_item: @checklist_item } }
      format.html { redirect_back(fallback_location: root_path) }
    end
  end

  def update_position
    if @checklist_item.update(position: params[:position])
      render json: { status: 'success' }
    else
      render json: { status: 'error' }, status: :unprocessable_entity
    end
  end

  private

  def set_task
    @task = current_user.tasks.find(params[:task_id])
  end

  def set_checklist_item
    @checklist_item = @task.checklist_items.find(params[:id])
  end

  def checklist_item_params
    params.require(:checklist_item).permit(:content, :completed, :position)
  end
end
