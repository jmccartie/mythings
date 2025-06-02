require 'rails_helper'

RSpec.describe Task, type: :model do
  describe 'validations' do
    it 'validates presence of title' do
      task = build(:task, title: nil)
      expect(task).not_to be_valid
      expect(task.errors[:title]).to include("can't be blank")
    end
    
    it 'validates presence of position' do
      task = build(:task, position: nil)
      task.valid?
      expect(task.position).to be_present
    end
  end

  describe 'associations' do
    it 'belongs to user' do
      task = create(:task)
      expect(task.user).to be_present
      expect(task.user).to be_a(User)
    end
    
    it 'belongs to area optionally' do
      task_without_area = create(:task, area: nil)
      task_with_area = create(:task, :with_area)
      
      expect(task_without_area.area).to be_nil
      expect(task_with_area.area).to be_a(Area)
    end
    
    it 'belongs to recurring_task optionally' do
      task_without_recurring = create(:task, recurring_task: nil)
      task_with_recurring = create(:task, :with_recurring_task)
      
      expect(task_without_recurring.recurring_task).to be_nil
      expect(task_with_recurring.recurring_task).to be_a(RecurringTask)
    end
    
    it { should have_many(:checklist_items).dependent(:destroy) }
    it { should accept_nested_attributes_for(:checklist_items).allow_destroy(true) }
  end

  describe 'scopes' do
    let(:user) { create(:user) }

    before do
      # Clean up any existing tasks to avoid interference
      Task.destroy_all
    end

    let!(:active_task) { create(:task, user: user, completed_at: nil, trashed_at: nil) }
    let!(:completed_task) { create(:task, user: user, completed_at: 1.hour.ago, trashed_at: nil) }
    let!(:trashed_task) { create(:task, user: user, trashed_at: 1.hour.ago) }
    let!(:today_task) { create(:task, user: user, when_date: Date.current, completed_at: nil, trashed_at: nil) }
    let!(:upcoming_task) { create(:task, user: user, when_date: 1.week.from_now, completed_at: nil, trashed_at: nil) }
    let!(:anytime_task) { create(:task, user: user, when_date: nil, due_date: nil, completed_at: nil, trashed_at: nil) }
    let!(:someday_task) { create(:task, user: user, when_date: 2.months.from_now, completed_at: nil, trashed_at: nil) }
    let!(:overdue_task) { create(:task, user: user, due_date: 1.day.ago, completed_at: nil, trashed_at: nil) }

    describe '.not_trashed' do
      it 'returns only non-trashed tasks' do
        user_tasks = user.tasks.not_trashed
        expect(user_tasks).to include(active_task, completed_task, today_task, upcoming_task, anytime_task, someday_task, overdue_task)
        expect(user_tasks).not_to include(trashed_task)
      end
    end

    describe '.trashed' do
      it 'returns only trashed tasks' do
        expect(user.tasks.trashed).to eq([trashed_task])
      end
    end

    describe '.completed' do
      it 'returns only completed, non-trashed tasks' do
        expect(user.tasks.completed).to eq([completed_task])
      end
    end

    describe '.active' do
      it 'returns only active (not completed), non-trashed tasks' do
        user_active_tasks = user.tasks.active
        expect(user_active_tasks).to include(active_task, today_task, upcoming_task, anytime_task, someday_task, overdue_task)
        expect(user_active_tasks).not_to include(completed_task, trashed_task)
      end
    end

    describe '.today' do
      it 'returns tasks scheduled for today' do
        expect(user.tasks.today).to eq([today_task])
      end
    end

    describe '.upcoming' do
      it 'returns tasks scheduled for tomorrow to 1 month from now' do
        expect(user.tasks.upcoming).to eq([upcoming_task])
      end
    end

    describe '.anytime' do
      it 'returns tasks with no when_date or due_date' do
        # The anytime scope includes both active and completed tasks
        # but we want to test that it correctly filters by when_date and due_date
        anytime_tasks = user.tasks.anytime
        expect(anytime_tasks).to include(anytime_task)
        
        # Verify that tasks with dates are not included
        expect(anytime_tasks).not_to include(today_task, upcoming_task, someday_task, overdue_task)
        
        # Verify that all returned tasks have nil when_date and due_date
        anytime_tasks.each do |task|
          expect(task.when_date).to be_nil
          expect(task.due_date).to be_nil
        end
      end
    end

    describe '.someday' do
      it 'returns tasks scheduled more than 1 month from now' do
        expect(user.tasks.someday).to eq([someday_task])
      end
    end

    describe '.overdue' do
      it 'returns incomplete tasks with due_date in the past' do
        expect(user.tasks.overdue).to eq([overdue_task])
      end
    end

    describe '.ordered' do
      before do
        # Clean up existing tasks for this specific test
        user.tasks.destroy_all
      end

      let!(:task1) { create(:task, user: user, position: 2) }
      let!(:task2) { create(:task, user: user, position: 1) }
      let!(:task3) { create(:task, user: user, position: 3) }

      it 'returns tasks ordered by position' do
        expect(user.tasks.ordered).to eq([task2, task1, task3])
      end
    end
  end

  describe 'logbook scopes' do
    let(:user) { create(:user) }
    
    before do
      travel_to Time.zone.parse('2023-06-15 12:00:00')
      # Clean up any existing tasks to avoid interference
      Task.destroy_all
    end

    after do
      travel_back
    end

    let!(:completed_today) { create(:task, user: user, completed_at: Time.current) }
    let!(:completed_yesterday) { create(:task, user: user, completed_at: 1.day.ago) }
    let!(:completed_this_week) { create(:task, user: user, completed_at: 3.days.ago) }
    let!(:completed_last_week) { create(:task, user: user, completed_at: 1.week.ago) }

    describe '.completed_today' do
      it 'returns tasks completed today' do
        expect(user.tasks.completed_today).to eq([completed_today])
      end
    end

    describe '.completed_yesterday' do
      it 'returns tasks completed yesterday' do
        expect(user.tasks.completed_yesterday).to eq([completed_yesterday])
      end
    end

    describe '.completed_this_week' do
      it 'returns tasks completed this week' do
        user_completed_this_week = user.tasks.completed_this_week
        expect(user_completed_this_week).to include(completed_today, completed_yesterday, completed_this_week)
        expect(user_completed_this_week).not_to include(completed_last_week)
      end
    end

    describe '.completed_last_week' do
      it 'returns tasks completed last week' do
        expect(user.tasks.completed_last_week).to eq([completed_last_week])
      end
    end
  end

  describe 'callbacks' do
    describe 'before_validation on create' do
      let(:user) { create(:user) }
      let(:area) { create(:area, user: user) }

      describe '#set_position' do
        context 'when task has an area' do
          it 'sets position based on area tasks' do
            create(:task, user: user, area: area, position: 1)
            create(:task, user: user, area: area, position: 2)
            
            task = build(:task, user: user, area: area, position: nil)
            task.valid?
            expect(task.position).to eq(3)
          end
        end

        context 'when task has no area' do
          it 'sets position based on user tasks' do
            create(:task, user: user, position: 1)
            create(:task, user: user, position: 2)
            
            task = build(:task, user: user, position: nil)
            task.valid?
            expect(task.position).to eq(3)
          end
        end

        context 'when position is already set' do
          it 'does not change the position' do
            task = build(:task, user: user, position: 5)
            task.valid?
            expect(task.position).to eq(5)
          end
        end
      end
    end
  end

  describe 'instance methods' do
    let(:task) { create(:task) }

    describe '#completed?' do
      it 'returns true when completed_at is present' do
        task.update!(completed_at: Time.current)
        expect(task.completed?).to be true
      end

      it 'returns false when completed_at is nil' do
        task.update!(completed_at: nil)
        expect(task.completed?).to be false
      end
    end

    describe '#trashed?' do
      it 'returns true when trashed_at is present' do
        task.update!(trashed_at: Time.current)
        expect(task.trashed?).to be true
      end

      it 'returns false when trashed_at is nil' do
        task.update!(trashed_at: nil)
        expect(task.trashed?).to be false
      end
    end

    describe '#complete!' do
      it 'sets completed_at to current time' do
        freeze_time do
          task.complete!
          expect(task.completed_at).to eq(Time.current)
        end
      end

      it 'persists the change' do
        task.complete!
        expect(task.reload.completed_at).to be_present
      end
    end

    describe '#incomplete!' do
      it 'sets completed_at to nil' do
        task.update!(completed_at: Time.current)
        task.incomplete!
        expect(task.completed_at).to be_nil
      end

      it 'persists the change' do
        task.update!(completed_at: Time.current)
        task.incomplete!
        expect(task.reload.completed_at).to be_nil
      end
    end

    describe '#trash!' do
      it 'sets trashed_at to current time' do
        freeze_time do
          task.trash!
          expect(task.trashed_at).to eq(Time.current)
        end
      end

      it 'persists the change' do
        task.trash!
        expect(task.reload.trashed_at).to be_present
      end
    end

    describe '#restore!' do
      it 'sets trashed_at to nil' do
        task.update!(trashed_at: Time.current)
        task.restore!
        expect(task.trashed_at).to be_nil
      end

      it 'persists the change' do
        task.update!(trashed_at: Time.current)
        task.restore!
        expect(task.reload.trashed_at).to be_nil
      end
    end

    describe '#overdue?' do
      it 'returns true when due_date is in the past and task is not completed' do
        task.update!(due_date: 1.day.ago, completed_at: nil)
        expect(task.overdue?).to be true
      end

      it 'returns false when due_date is in the future' do
        task.update!(due_date: 1.day.from_now, completed_at: nil)
        expect(task.overdue?).to be false
      end

      it 'returns false when task is completed' do
        task.update!(due_date: 1.day.ago, completed_at: Time.current)
        expect(task.overdue?).to be false
      end

      it 'returns false when due_date is nil' do
        task.update!(due_date: nil, completed_at: nil)
        expect(task.overdue?).to be false
      end
    end

    describe '#days_until_due' do
      before { travel_to Date.parse('2023-06-15') }
      after { travel_back }

      it 'returns nil when due_date is nil' do
        task.update!(due_date: nil)
        expect(task.days_until_due).to be_nil
      end

      it 'returns positive number for future due dates' do
        task.update!(due_date: Date.parse('2023-06-18'))
        expect(task.days_until_due).to eq(3)
      end

      it 'returns zero for today' do
        task.update!(due_date: Date.parse('2023-06-15'))
        expect(task.days_until_due).to eq(0)
      end

      it 'returns negative number for past due dates' do
        task.update!(due_date: Date.parse('2023-06-12'))
        expect(task.days_until_due).to eq(-3)
      end
    end

    describe '#due_date_text' do
      before { travel_to Date.parse('2023-06-15') }
      after { travel_back }

      it 'returns nil when due_date is nil' do
        task.update!(due_date: nil)
        expect(task.due_date_text).to be_nil
      end

      it 'returns overdue text for past dates' do
        task.update!(due_date: Date.parse('2023-06-12'))
        expect(task.due_date_text).to eq('3 days overdue')
      end

      it 'returns singular overdue text for 1 day' do
        task.update!(due_date: Date.parse('2023-06-14'))
        expect(task.due_date_text).to eq('1 day overdue')
      end

      it 'returns "Due today" for today' do
        task.update!(due_date: Date.parse('2023-06-15'))
        expect(task.due_date_text).to eq('Due today')
      end

      it 'returns "1 day left" for tomorrow' do
        task.update!(due_date: Date.parse('2023-06-16'))
        expect(task.due_date_text).to eq('1 day left')
      end

      it 'returns days left for future dates' do
        task.update!(due_date: Date.parse('2023-06-18'))
        expect(task.due_date_text).to eq('3 days left')
      end
    end

    describe '#scheduled_for_today?' do
      it 'returns true when when_date is today' do
        task.update!(when_date: Date.current)
        expect(task.scheduled_for_today?).to be true
      end

      it 'returns false when when_date is not today' do
        task.update!(when_date: Date.current + 1.day)
        expect(task.scheduled_for_today?).to be false
      end

      it 'returns false when when_date is nil' do
        task.update!(when_date: nil)
        expect(task.scheduled_for_today?).to be false
      end
    end

    describe '#scheduled_for_upcoming?' do
      it 'returns true when when_date is in upcoming range' do
        task.update!(when_date: 1.week.from_now)
        expect(task.scheduled_for_upcoming?).to be true
      end

      it 'returns false when when_date is today' do
        task.update!(when_date: Date.current)
        expect(task.scheduled_for_upcoming?).to be false
      end

      it 'returns false when when_date is more than 1 month away' do
        task.update!(when_date: 2.months.from_now)
        expect(task.scheduled_for_upcoming?).to be false
      end

      it 'returns false when when_date is nil' do
        task.update!(when_date: nil)
        expect(task.scheduled_for_upcoming?).to be false
      end
    end

    describe '#in_anytime?' do
      it 'returns true when both when_date and due_date are nil' do
        task.update!(when_date: nil, due_date: nil)
        expect(task.in_anytime?).to be true
      end

      it 'returns false when when_date is present' do
        task.update!(when_date: Date.current, due_date: nil)
        expect(task.in_anytime?).to be false
      end

      it 'returns false when due_date is present' do
        task.update!(when_date: nil, due_date: Date.current)
        expect(task.in_anytime?).to be false
      end
    end

    describe '#in_someday?' do
      it 'returns true when due_date is more than 1 month away' do
        task.update!(due_date: 2.months.from_now)
        expect(task.in_someday?).to be true
      end

      it 'returns true when when_date is more than 1 month away' do
        task.update!(when_date: 2.months.from_now)
        expect(task.in_someday?).to be true
      end

      it 'returns false when dates are within 1 month' do
        task.update!(when_date: 1.week.from_now, due_date: 2.weeks.from_now)
        expect(task.in_someday?).to be false
      end
    end

    describe '#smart_list' do
      it 'returns "today" for tasks scheduled today' do
        task.update!(when_date: Date.current)
        expect(task.smart_list).to eq('today')
      end

      it 'returns "upcoming" for tasks in upcoming range' do
        task.update!(when_date: 1.week.from_now)
        expect(task.smart_list).to eq('upcoming')
      end

      it 'returns "someday" for tasks in someday range' do
        task.update!(when_date: 2.months.from_now)
        expect(task.smart_list).to eq('someday')
      end

      it 'returns "anytime" for tasks with no dates' do
        task.update!(when_date: nil, due_date: nil)
        expect(task.smart_list).to eq('anytime')
      end
    end

    describe '#completed_date_group' do
      before { travel_to Time.zone.parse('2023-06-15 12:00:00') }
      after { travel_back }

      it 'returns nil when not completed' do
        task.update!(completed_at: nil)
        expect(task.completed_date_group).to be_nil
      end

      it 'returns "Today" for tasks completed today' do
        task.update!(completed_at: Time.current)
        expect(task.completed_date_group).to eq('Today')
      end

      it 'returns "Yesterday" for tasks completed yesterday' do
        task.update!(completed_at: 1.day.ago)
        expect(task.completed_date_group).to eq('Yesterday')
      end

      it 'returns "This Week" for tasks completed this week' do
        task.update!(completed_at: 3.days.ago)
        expect(task.completed_date_group).to eq('This Week')
      end

      it 'returns "Last Week" for tasks completed last week' do
        task.update!(completed_at: 1.week.ago)
        expect(task.completed_date_group).to eq('Last Week')
      end

      it 'returns month/year for older tasks' do
        task.update!(completed_at: 2.months.ago)
        expect(task.completed_date_group).to eq('April 2023')
      end
    end
  end

  describe 'class methods' do
    describe '.logbook_groups' do
      let(:user) { create(:user) }
      
      before do
        travel_to Time.zone.parse('2023-06-15 12:00:00')
        # Clean up any existing tasks to avoid interference
        Task.destroy_all
      end
      
      after do
        travel_back
      end

      let!(:task_today) { create(:task, user: user, completed_at: Time.current) }
      let!(:task_yesterday) { create(:task, user: user, completed_at: 1.day.ago) }
      let!(:task_this_week) { create(:task, user: user, completed_at: 3.days.ago) }
      let!(:incomplete_task) { create(:task, user: user, completed_at: nil) }

      it 'groups completed tasks by date' do
        groups = user.tasks.logbook_groups
        
        expect(groups['Today']).to eq([task_today])
        expect(groups['Yesterday']).to eq([task_yesterday])
        expect(groups['This Week']).to eq([task_this_week])
        expect(groups.values.flatten).not_to include(incomplete_task)
      end

      it 'orders tasks by completion date descending' do
        task_later = create(:task, user: user, completed_at: Time.current + 1.hour)
        groups = user.tasks.logbook_groups
        
        expect(groups['Today']).to eq([task_later, task_today])
      end
    end
  end

  describe 'factory' do
    it 'has a valid factory' do
      task = build(:task)
      expect(task).to be_valid
    end

    it 'creates a task with valid attributes' do
      task = create(:task)
      expect(task.title).to be_present
      expect(task.position).to be_present
      expect(task.user).to be_present
    end

    describe 'traits' do
      it 'creates completed tasks' do
        task = create(:task, :completed)
        expect(task.completed?).to be true
      end

      it 'creates trashed tasks' do
        task = create(:task, :trashed)
        expect(task.trashed?).to be true
      end

      it 'creates today tasks' do
        task = create(:task, :today)
        expect(task.when_date).to eq(Date.current)
      end

      it 'creates upcoming tasks' do
        task = create(:task, :upcoming)
        expect(task.when_date).to be > Date.current
        expect(task.when_date).to be <= 1.month.from_now
      end

      it 'creates someday tasks' do
        task = create(:task, :someday)
        expect(task.when_date).to be > 1.month.from_now
      end

      it 'creates overdue tasks' do
        task = create(:task, :overdue)
        expect(task.due_date).to be < Date.current
        expect(task.completed?).to be false
      end
    end
  end

  describe 'dependent destroy' do
    let(:task) { create(:task) }

    it 'destroys associated checklist items when task is destroyed' do
      checklist_item = create(:checklist_item, task: task)
      expect { task.destroy }.to change { ChecklistItem.count }.by(-1)
    end
  end

  describe 'nested attributes' do
    let(:user) { create(:user) }

    it 'accepts nested attributes for checklist items' do
      task_params = {
        title: 'Test Task',
        user: user,
        checklist_items_attributes: [
          { content: 'First item', position: 1 },
          { content: 'Second item', position: 2 }
        ]
      }
      
      task = Task.create!(task_params)
      expect(task.checklist_items.count).to eq(2)
      expect(task.checklist_items.map(&:content)).to contain_exactly('First item', 'Second item')
    end

    it 'rejects checklist items with blank content' do
      task_params = {
        title: 'Test Task',
        user: user,
        checklist_items_attributes: [
          { content: 'Valid item', position: 1 },
          { content: '', position: 2 },
          { content: nil, position: 3 }
        ]
      }
      
      task = Task.create!(task_params)
      expect(task.checklist_items.count).to eq(1)
      expect(task.checklist_items.first.content).to eq('Valid item')
    end
  end
end 