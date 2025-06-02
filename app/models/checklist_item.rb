class ChecklistItem < ApplicationRecord
  belongs_to :task
  
  validates :content, presence: true
  validates :position, presence: true
  
  scope :ordered, -> { order(:position) }
  scope :completed, -> { where(completed: true) }
  scope :active, -> { where(completed: false) }
  
  before_validation :set_position, on: :create
  
  def complete!
    update!(completed: true)
  end
  
  def incomplete!
    update!(completed: false)
  end
  
  private
  
  def set_position
    # Only set position if it's not already set (nil or blank)
    # This prevents overriding positions set through nested attributes
    if position.blank?
      self.position = (task.checklist_items.maximum(:position) || 0) + 1
    end
  end
end
