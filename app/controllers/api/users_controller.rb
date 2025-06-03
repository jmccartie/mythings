class Api::UsersController < ApplicationController
  before_action :authenticate_user!

  def timezones
    render json: {
      success: true,
      data: {
        timezones: ActiveSupport::TimeZone.all.map(&:name).sort
      }
    }
  end
end 