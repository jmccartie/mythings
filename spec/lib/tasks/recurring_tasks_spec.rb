require 'rails_helper'
require 'rake'

RSpec.describe 'recurring_tasks rake tasks', type: :task do
  before do
    Rake.application.rake_require 'tasks/recurring_tasks'
    Rake::Task.define_task(:environment)
  end

  describe 'recurring_tasks:generate' do
    let(:task) { Rake::Task['recurring_tasks:generate'] }
    let(:user) { create(:user) }

    before do
      task.reenable
    end

    context 'with daily recurring task ready for generation' do
      let!(:recurring_task) { create(:recurring_task, :daily, user: user, start_date: Date.current) }

      it 'generates a new task' do
        expect { task.invoke }.to change(Task, :count).by(1)
      end

      it 'updates the recurring task' do
        task.invoke
        recurring_task.reload
        expect(recurring_task.occurrences_created).to eq(1)
        expect(recurring_task.last_generated_date).to eq(Date.current)
      end

      it 'outputs generation message' do
        expect { task.invoke }.to output(/Generated task/).to_stdout
      end
    end

    context 'with daily recurring task not ready for generation' do
      let!(:recurring_task) { create(:recurring_task, :daily, user: user, start_date: 1.week.from_now.to_date) }

      it 'does not generate a new task' do
        expect { task.invoke }.not_to change(Task, :count)
      end
    end

    context 'with after_completion recurring task' do
      let!(:recurring_task) { create(:recurring_task, :after_completion, user: user) }

      context 'when no tasks exist' do
        it 'does not generate a new task' do
          expect { task.invoke }.not_to change(Task, :count)
        end
      end

      context 'when last task is not completed' do
        before do
          create(:task, recurring_task: recurring_task, user: user)
        end

        it 'does not generate a new task' do
          expect { task.invoke }.not_to change(Task, :count)
        end
      end

      context 'when last task is completed' do
        before do
          # Complete a task 1 week ago so the next occurrence is due today
          completed_task = create(:task, recurring_task: recurring_task, user: user, completed_at: 1.week.ago)
          completed_task.update!(completed_at: 1.week.ago)
        end

        it 'generates a new task' do
          expect { task.invoke }.to change(Task, :count).by(1)
        end
      end
    end

    context 'with recurring task that should end' do
      let!(:recurring_task) { create(:recurring_task, :ends_after_count, user: user, after_count: 1, occurrences_created: 1) }

      it 'does not generate a new task' do
        expect { task.invoke }.not_to change(Task, :count)
      end
    end

    context 'with existing task for the same date' do
      let!(:recurring_task) { create(:recurring_task, :daily, user: user, start_date: Date.current, last_generated_date: Date.current) }
      let!(:existing_task) { create(:task, recurring_task: recurring_task, user: user, when_date: Date.current + 1.day) }

      before do
        # Manually set up the scenario where next occurrence would be tomorrow but task already exists
        recurring_task.update!(last_generated_date: Date.current)
      end

      it 'does not generate a duplicate task' do
        expect { task.invoke }.not_to change(Task, :count)
      end
    end

    context 'with error in processing' do
      let!(:recurring_task) { create(:recurring_task, :daily, user: user) }

      before do
        allow(recurring_task).to receive(:should_end?).and_raise(StandardError, 'Test error')
        # Create a mock relation that responds to find_each
        mock_relation = double('ActiveRecord::Relation')
        allow(mock_relation).to receive(:find_each).and_yield(recurring_task)
        allow(RecurringTask).to receive(:includes).and_return(mock_relation)
      end

      it 'handles errors gracefully' do
        expect { task.invoke }.to output(/Error processing recurring task/).to_stdout
      end

      it 'continues processing other tasks' do
        expect { task.invoke }.not_to raise_error
      end
    end

    it 'outputs completion summary' do
      expect { task.invoke }.to output(/Recurring task generation completed/).to_stdout
    end
  end

  describe 'recurring_tasks:status' do
    let(:task) { Rake::Task['recurring_tasks:status'] }
    let(:user) { create(:user) }

    before do
      task.reenable
    end

    context 'with recurring tasks' do
      let!(:active_task) { create(:recurring_task, :daily, user: user, title: 'Active Task') }
      let!(:ended_task) { create(:recurring_task, :ends_after_count, user: user, title: 'Ended Task', after_count: 1, occurrences_created: 1) }

      it 'outputs status report header' do
        expect { task.invoke }.to output(/Recurring Tasks Status Report/).to_stdout
      end

      it 'outputs task details' do
        expect { task.invoke }.to output(/Active Task/).to_stdout
      end

      it 'shows correct status for active tasks' do
        expect { task.invoke }.to output(/Status: READY TO GENERATE|SCHEDULED/).to_stdout
      end

      it 'shows correct status for ended tasks' do
        expect { task.invoke }.to output(/Status: ENDED/).to_stdout
      end
    end

    context 'with no recurring tasks' do
      it 'outputs header only' do
        expect { task.invoke }.to output(/Recurring Tasks Status Report/).to_stdout
      end
    end
  end
end 