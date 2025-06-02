class User < ApplicationRecord
  # Include default devise modules. Others available are:
  # :confirmable, :lockable, :timeoutable, :trackable and :omniauthable
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable
         
  validates :name, presence: true
  validates :timezone, presence: true, inclusion: { 
    in: ActiveSupport::TimeZone.all.map(&:name),
    message: "is not a valid timezone"
  }
         
  has_many :areas, dependent: :destroy
  has_many :tasks, dependent: :destroy
  has_many :recurring_tasks, dependent: :destroy
  
  # Set default values
  before_validation :set_defaults, on: :create
  
  # Get the current date in the user's timezone
  def current_date_in_timezone
    Time.current.in_time_zone(timezone).to_date
  end
  
  # Convert a date to the user's timezone
  def date_in_timezone(date)
    return nil unless date
    Time.zone.parse(date.to_s).in_time_zone(timezone).to_date
  end
  
  private
  
  def set_defaults
    self.timezone ||= 'UTC'
    self.name ||= email.split('@').first.titleize if email.present?
  end
end
