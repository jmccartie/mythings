class Task < ApplicationRecord
  belongs_to :user
  belongs_to :area, optional: true
  belongs_to :recurring_task, optional: true
  has_many :checklist_items, -> { order(:position) }, dependent: :destroy
  
  accepts_nested_attributes_for :checklist_items, allow_destroy: true, reject_if: proc { |attributes| attributes['content'].blank? }
  
  validates :title, presence: true
  validates :position, presence: true
  
  # Soft delete scope - only show non-trashed tasks by default
  scope :not_trashed, -> { where(trashed_at: nil) }
  scope :trashed, -> { where.not(trashed_at: nil) }
  
  scope :ordered, -> { order(:position) }
  scope :completed, -> { not_trashed.where.not(completed_at: nil) }
  scope :active, -> { not_trashed.where(completed_at: nil) }
  scope :today, -> { not_trashed.where(when_date: Date.current) }
  scope :upcoming, -> { not_trashed.where(when_date: Date.current.tomorrow..1.month.from_now) }
  scope :anytime, -> { not_trashed.where(when_date: nil, due_date: nil) }
  scope :someday, -> { not_trashed.where('due_date > ? OR (due_date IS NULL AND when_date > ?)', 1.month.from_now, 1.month.from_now) }
  scope :overdue, -> { not_trashed.where('due_date < ? AND completed_at IS NULL', Date.current) }
  
  # Logbook scopes - completed tasks grouped by date
  scope :completed_today, -> { completed.where(completed_at: Date.current.beginning_of_day..Date.current.end_of_day) }
  scope :completed_yesterday, -> { completed.where(completed_at: Date.current.yesterday.beginning_of_day..Date.current.yesterday.end_of_day) }
  scope :completed_this_week, -> { completed.where(completed_at: Date.current.beginning_of_week..Date.current.end_of_week) }
  scope :completed_last_week, -> { completed.where(completed_at: Date.current.last_week.beginning_of_week..Date.current.last_week.end_of_week) }
  
  before_validation :set_position, on: :create
  
  def completed?
    completed_at.present?
  end
  
  def trashed?
    trashed_at.present?
  end
  
  def complete!
    update!(completed_at: Time.current)
  end
  
  def incomplete!
    update!(completed_at: nil)
  end
  
  def trash!
    update!(trashed_at: Time.current)
  end
  
  def restore!
    update!(trashed_at: nil)
  end
  
  def move_to_trash!
    trash!
  end
  
  def overdue?
    due_date.present? && due_date < Date.current && !completed?
  end
  
  def days_until_due
    return nil unless due_date.present?
    (due_date - Date.current).to_i
  end
  
  def due_date_text
    return nil unless due_date.present?
    
    days_left = days_until_due
    
    if days_left < 0
      "#{days_left.abs} day#{'s' if days_left.abs != 1} overdue"
    elsif days_left == 0
      "Due today"
    elsif days_left == 1
      "1 day left"
    else
      "#{days_left} days left"
    end
  end
  
  def scheduled_for_today?
    when_date == Date.current
  end
  
  def scheduled_for_upcoming?
    when_date.present? && when_date > Date.current && when_date <= 1.month.from_now
  end
  
  def in_anytime?
    when_date.nil? && due_date.nil?
  end
  
  def in_someday?
    (due_date.present? && due_date > 1.month.from_now) || 
    (when_date.present? && when_date > 1.month.from_now)
  end
  
  # Smart list categorization like Things
  def smart_list
    return 'today' if scheduled_for_today?
    return 'upcoming' if scheduled_for_upcoming?
    return 'someday' if in_someday?
    'anytime'
  end
  
  # Logbook helpers
  def completed_date_group
    return nil unless completed_at
    
    if completed_at >= Date.current.beginning_of_day
      'Today'
    elsif completed_at >= Date.current.yesterday.beginning_of_day
      'Yesterday'
    elsif completed_at >= Date.current.beginning_of_week
      'This Week'
    elsif completed_at >= Date.current.last_week.beginning_of_week
      'Last Week'
    else
      completed_at.strftime('%B %Y')
    end
  end
  
  # Group completed tasks by date for logbook
  def self.logbook_groups
    completed.order(completed_at: :desc).group_by(&:completed_date_group)
  end
  
  private
  
  def set_position
    if area.present?
      self.position ||= (area.tasks.maximum(:position) || 0) + 1
    else
      self.position ||= (user.tasks.maximum(:position) || 0) + 1
    end
  end
end
