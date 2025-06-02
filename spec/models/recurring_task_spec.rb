require 'rails_helper'

RSpec.describe RecurringTask, type: :model do
  describe 'associations' do
    it { should belong_to(:user) }
    it { should belong_to(:area).optional }
    it { should have_many(:tasks).dependent(:destroy) }
  end

  describe 'validations' do
    it { should validate_presence_of(:title) }
    it { should validate_presence_of(:recurring_type) }
    it { should validate_inclusion_of(:recurring_type).in_array(%w[after_completion daily weekly monthly yearly]) }
    it { should validate_presence_of(:interval) }
    it { should validate_numericality_of(:interval).is_greater_than(0) }
    it { should validate_inclusion_of(:ends_type).in_array(%w[never date after]) }

    context 'when ends_type is date' do
      subject { build(:recurring_task, ends_type: 'date') }
      it { should validate_presence_of(:end_date) }
    end

    context 'when ends_type is after' do
      subject { build(:recurring_task, ends_type: 'after') }
      it { should validate_presence_of(:after_count) }
      it { should validate_numericality_of(:after_count).is_greater_than(0) }
    end

    context 'when recurring_type is not after_completion' do
      subject { build(:recurring_task, recurring_type: 'daily') }
      it { should validate_presence_of(:start_date) }
    end

    context 'when recurring_type is weekly' do
      subject { build(:recurring_task, recurring_type: 'weekly') }
      it { should validate_presence_of(:day_of_week) }
      it { should validate_inclusion_of(:day_of_week).in_range(0..6) }
    end

    context 'when recurring_type is yearly' do
      subject { build(:recurring_task, recurring_type: 'yearly') }
      it { should validate_presence_of(:month) }
      it { should validate_inclusion_of(:month).in_range(0..11) }
    end

    context 'when recurring_type is after_completion' do
      subject { build(:recurring_task, recurring_type: 'after_completion') }
      it { should validate_presence_of(:unit) }
      it { should validate_inclusion_of(:unit).in_array(%w[day week month year]) }
    end
  end

  describe '#description' do
    context 'after_completion type' do
      let(:recurring_task) { build(:recurring_task, :after_completion, interval: 2, unit: 'week') }
      
      it 'returns correct description' do
        expect(recurring_task.description).to eq('2 weeks after completion')
      end
    end

    context 'daily type' do
      let(:recurring_task) { build(:recurring_task, :daily, interval: 3) }
      
      it 'returns correct description' do
        expect(recurring_task.description).to eq('Every 3 days')
      end
    end

    context 'weekly type' do
      let(:recurring_task) { build(:recurring_task, :weekly, interval: 2, day_of_week: 1) }
      
      it 'returns correct description' do
        expect(recurring_task.description).to eq('Every 2 weeks on Monday')
      end
    end

    context 'monthly type with specific day' do
      let(:recurring_task) { build(:recurring_task, :monthly_day, day_type: '15', day_of_week_value: 'day') }
      
      it 'returns correct description' do
        expect(recurring_task.description).to eq('Every month on the 15th')
      end
    end

    context 'monthly type with weekday' do
      let(:recurring_task) { build(:recurring_task, :monthly_weekday, day_type: '2', day_of_week_value: '1') }
      
      it 'returns correct description' do
        expect(recurring_task.description).to eq('Every month on the 2nd Monday')
      end
    end
  end

  describe '#should_end?' do
    context 'when ends_type is never' do
      let(:recurring_task) { build(:recurring_task, ends_type: 'never') }
      
      it 'returns false' do
        expect(recurring_task.should_end?).to be false
      end
    end

    context 'when ends_type is date' do
      context 'and end_date is in the future' do
        let(:recurring_task) { build(:recurring_task, ends_type: 'date', end_date: 1.week.from_now.to_date) }
        
        it 'returns false' do
          expect(recurring_task.should_end?).to be false
        end
      end

      context 'and end_date is in the past' do
        let(:recurring_task) { build(:recurring_task, ends_type: 'date', end_date: 1.week.ago.to_date) }
        
        it 'returns true' do
          expect(recurring_task.should_end?).to be true
        end
      end
    end

    context 'when ends_type is after' do
      context 'and occurrences_created is less than after_count' do
        let(:recurring_task) { build(:recurring_task, ends_type: 'after', after_count: 5, occurrences_created: 3) }
        
        it 'returns false' do
          expect(recurring_task.should_end?).to be false
        end
      end

      context 'and occurrences_created equals after_count' do
        let(:recurring_task) { build(:recurring_task, ends_type: 'after', after_count: 5, occurrences_created: 5) }
        
        it 'returns true' do
          expect(recurring_task.should_end?).to be true
        end
      end
    end
  end

  describe '#next_occurrence_date' do
    let(:user) { create(:user) }
    
    context 'daily recurring task' do
      let(:recurring_task) { create(:recurring_task, :daily, user: user, start_date: Date.new(2025, 1, 1)) }
      
      context 'for first task generation' do
        it 'returns the start_date' do
          expect(recurring_task.next_occurrence_date).to eq(Date.new(2025, 1, 1))
        end
      end

      context 'for subsequent task generation' do
        before do
          recurring_task.update!(last_generated_date: Date.new(2025, 1, 1))
        end
        
        it 'returns start_date + interval' do
          expect(recurring_task.next_occurrence_date).to eq(Date.new(2025, 1, 2))
        end
      end
    end

    context 'weekly recurring task' do
      let(:recurring_task) { create(:recurring_task, :weekly, user: user, start_date: Date.new(2025, 1, 1), day_of_week: 1) } # Monday
      
      context 'for first task generation' do
        it 'adjusts to the correct day of week' do
          # Jan 1, 2025 is a Wednesday (3), so next Monday is Jan 6
          expect(recurring_task.next_occurrence_date).to eq(Date.new(2025, 1, 6))
        end
      end
    end

    context 'monthly recurring task with specific day' do
      let(:recurring_task) { create(:recurring_task, :monthly_day, user: user, start_date: Date.new(2025, 1, 1), day_type: '15', day_of_week_value: 'day') }
      
      context 'for first task generation' do
        it 'returns the 15th of the start month' do
          expect(recurring_task.next_occurrence_date).to eq(Date.new(2025, 1, 15))
        end
      end

      context 'for subsequent task generation' do
        before do
          recurring_task.update!(last_generated_date: Date.new(2025, 1, 15))
        end
        
        it 'returns the 15th of the next month' do
          expect(recurring_task.next_occurrence_date).to eq(Date.new(2025, 2, 15))
        end
      end
    end

    context 'after_completion recurring task' do
      let(:recurring_task) { create(:recurring_task, :after_completion, user: user, interval: 1, unit: 'week') }
      
      context 'when no tasks exist' do
        it 'returns nil' do
          expect(recurring_task.next_occurrence_date).to be_nil
        end
      end

      context 'when last task is not completed' do
        before do
          create(:task, recurring_task: recurring_task, user: user)
        end
        
        it 'returns nil' do
          expect(recurring_task.next_occurrence_date).to be_nil
        end
      end

      context 'when last task is completed' do
        before do
          create(:task, :completed, recurring_task: recurring_task, user: user, completed_at: Date.new(2025, 1, 1))
        end
        
        it 'returns completion date + interval' do
          expect(recurring_task.next_occurrence_date).to eq(Date.new(2025, 1, 8))
        end
      end
    end

    context 'when recurring task should end' do
      let(:recurring_task) { create(:recurring_task, :ends_after_count, user: user, after_count: 1, occurrences_created: 1) }
      
      it 'returns nil' do
        expect(recurring_task.next_occurrence_date).to be_nil
      end
    end
  end

  describe '#generate_next_task!' do
    let(:user) { create(:user) }
    let(:recurring_task) { create(:recurring_task, :daily, user: user, title: 'Daily Task') }
    
    context 'when recurring task should not end' do
      it 'creates a new task' do
        expect { recurring_task.generate_next_task! }.to change(Task, :count).by(1)
      end

      it 'sets correct task attributes' do
        task = recurring_task.generate_next_task!
        
        expect(task.title).to eq('Daily Task')
        expect(task.user).to eq(user)
        expect(task.recurring_task).to eq(recurring_task)
        expect(task.when_date).to eq(recurring_task.start_date)
      end

      it 'updates occurrences_created' do
        expect { recurring_task.generate_next_task! }.to change(recurring_task, :occurrences_created).by(1)
      end

      it 'updates last_generated_date' do
        recurring_task.generate_next_task!
        expect(recurring_task.last_generated_date).to eq(recurring_task.start_date)
      end
    end

    context 'when recurring task should end' do
      let(:recurring_task) { create(:recurring_task, :ends_after_count, user: user, after_count: 1, occurrences_created: 1) }
      
      it 'returns nil' do
        expect(recurring_task.generate_next_task!).to be_nil
      end

      it 'does not create a new task' do
        expect { recurring_task.generate_next_task! }.not_to change(Task, :count)
      end
    end
  end
end 