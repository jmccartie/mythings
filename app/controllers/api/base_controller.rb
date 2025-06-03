class Api::BaseController < ApplicationController
  # Always respond with JSON
  respond_to :json
  
  # Don't load sidebar data for API requests
  skip_before_action :load_sidebar_data
  
  private
  
  def render_success(data = {}, message = nil)
    response = { success: true }
    response[:message] = message if message
    response[:data] = data unless data.empty?
    render json: response
  end
  
  def render_error(message, errors = [], status = :unprocessable_entity)
    render json: {
      success: false,
      message: message,
      errors: errors
    }, status: status
  end
  
  def render_not_found(message = "Resource not found")
    render json: {
      success: false,
      message: message
    }, status: :not_found
  end
end 