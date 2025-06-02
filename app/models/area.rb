class Area < ApplicationRecord
  belongs_to :user
  has_many :tasks, dependent: :destroy
  
  validates :name, presence: true, uniqueness: { scope: :user_id }
  validates :position, presence: true, uniqueness: { scope: :user_id }
  validates :color, presence: true
  
  scope :ordered, -> { order(:position) }
  
  before_validation :set_position, on: :create
  before_validation :set_default_color, on: :create
  
  def active_tasks_count
    tasks.active.count
  end
  
  private
  
  def set_position
    self.position ||= (user.areas.maximum(:position) || 0) + 1
  end
  
  def set_default_color
    self.color ||= '#007aff'
  end
end
