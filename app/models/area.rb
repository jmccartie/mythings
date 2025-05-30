class Area < ApplicationRecord
  belongs_to :user
  has_many :tasks, dependent: :destroy
  
  validates :name, presence: true, uniqueness: true
  validates :position, presence: true, uniqueness: true
  validates :color, presence: true
  
  scope :ordered, -> { order(:position) }
  
  before_validation :set_position, on: :create
  before_validation :set_default_color, on: :create
  
  private
  
  def set_position
    self.position ||= (user.areas.maximum(:position) || 0) + 1
  end
  
  def set_default_color
    self.color ||= '#007aff'
  end
end
