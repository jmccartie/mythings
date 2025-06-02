require 'rails_helper'

RSpec.describe 'Recurring Tasks', type: :system, js: true do
  let(:user) { create(:user) }
  let(:area) { create(:area, user: user, name: 'Work') }

  before do
    sign_in user
  end

  describe 'Creating a recurring task' do
    before do
      visit recurring_tasks_path
    end

    it 'opens the modal when clicking New Repeating To-Do' do
      click_button 'New Repeating To-Do'
      
      expect(page).to have_css('#recurring-task-modal', visible: true)
      expect(page).to have_text('New Repeating To-Do')
    end

    it 'creates a daily recurring task' do
      click_button 'New Repeating To-Do'
      
      # Step 1: Configure recurring options
      select 'Daily', from: 'recurring-type'
      fill_in 'daily-number', with: '2'
      fill_in 'daily-start-date', with: Date.current.strftime('%Y-%m-%d')
      select 'Never', from: 'daily-ends'
      
      click_button 'Continue'
      
      # Step 2: Configure task details
      fill_in 'task-title', with: 'Daily Exercise'
      fill_in 'task-notes', with: 'Go for a run'
      select area.name, from: 'task-area'
      
      click_button 'Create Repeating To-Do'
      
      # Should redirect and show success message
      expect(page).to have_current_path(recurring_tasks_path)
      expect(page).to have_text('Recurring task created successfully!')
      expect(page).to have_text('Daily Exercise')
      expect(page).to have_text('Every 2 days')
    end

    it 'creates a weekly recurring task' do
      click_button 'New Repeating To-Do'
      
      select 'Weekly', from: 'recurring-type'
      fill_in 'weekly-number', with: '1'
      select 'Monday', from: 'weekly-day'
      fill_in 'weekly-start-date', with: Date.current.strftime('%Y-%m-%d')
      
      click_button 'Continue'
      
      fill_in 'task-title', with: 'Weekly Meeting'
      
      click_button 'Create Repeating To-Do'
      
      expect(page).to have_text('Weekly Meeting')
      expect(page).to have_text('Every week on Monday')
    end

    it 'creates a monthly recurring task with specific day' do
      click_button 'New Repeating To-Do'
      
      select 'Monthly', from: 'recurring-type'
      fill_in 'monthly-number', with: '1'
      choose 'monthly-day-option'
      fill_in 'monthly-day-number', with: '15'
      
      click_button 'Continue'
      
      fill_in 'task-title', with: 'Monthly Report'
      
      click_button 'Create Repeating To-Do'
      
      expect(page).to have_text('Monthly Report')
      expect(page).to have_text('Every month on the 15th')
    end

    it 'creates an after completion recurring task' do
      click_button 'New Repeating To-Do'
      
      select 'After completion', from: 'recurring-type'
      fill_in 'after-completion-number', with: '3'
      select 'weeks', from: 'after-completion-unit'
      
      click_button 'Continue'
      
      fill_in 'task-title', with: 'Quarterly Review'
      
      click_button 'Create Repeating To-Do'
      
      expect(page).to have_text('Quarterly Review')
      expect(page).to have_text('3 weeks after completion')
    end

    it 'validates required fields' do
      click_button 'New Repeating To-Do'
      click_button 'Continue'
      
      fill_in 'task-title', with: '' # Empty title
      
      click_button 'Create Repeating To-Do'
      
      # Should show error and not redirect
      expect(page).to have_css('#recurring-task-modal', visible: true)
    end

    it 'closes modal when clicking outside' do
      click_button 'New Repeating To-Do'
      
      # Click on the modal backdrop
      find('#recurring-task-modal').click
      
      expect(page).not_to have_css('#recurring-task-modal', visible: true)
    end
  end

  describe 'Editing a recurring task' do
    let!(:recurring_task) { create(:recurring_task, :daily, user: user, title: 'Original Task', interval: 1) }

    before do
      visit recurring_tasks_path
    end

    it 'opens the modal with existing data when clicking Edit' do
      click_button 'Edit'
      
      expect(page).to have_css('#recurring-task-modal', visible: true)
      expect(page).to have_text('Edit Repeating To-Do')
      
      # Should be on step 1 with existing data
      expect(page).to have_select('recurring-type', selected: 'Daily')
      expect(page).to have_field('daily-number', with: '1')
    end

    it 'updates a recurring task' do
      click_button 'Edit'
      
      # Change the interval
      fill_in 'daily-number', with: '3'
      
      click_button 'Continue'
      
      # Change the title
      fill_in 'task-title', with: 'Updated Task'
      
      click_button 'Update Repeating To-Do'
      
      expect(page).to have_current_path(recurring_tasks_path)
      expect(page).to have_text('Recurring task updated successfully!')
      expect(page).to have_text('Updated Task')
      expect(page).to have_text('Every 3 days')
    end
  end

  describe 'Deleting a recurring task' do
    let!(:recurring_task) { create(:recurring_task, user: user, title: 'Task to Delete') }

    before do
      visit recurring_tasks_path
    end

    it 'deletes a recurring task with confirmation' do
      accept_confirm do
        click_button 'Delete'
      end
      
      expect(page).to have_current_path(recurring_tasks_path)
      expect(page).not_to have_text('Task to Delete')
    end

    it 'cancels deletion when dismissing confirmation' do
      dismiss_confirm do
        click_button 'Delete'
      end
      
      expect(page).to have_text('Task to Delete')
    end
  end

  describe 'Recurring tasks index page' do
    context 'with no recurring tasks' do
      it 'shows empty state' do
        visit recurring_tasks_path
        
        expect(page).to have_text('No recurring tasks yet')
        expect(page).to have_text('Create repeating to-dos to automate your routine tasks')
        expect(page).to have_button('Create Your First Repeating To-Do')
      end
    end

    context 'with recurring tasks' do
      let!(:daily_task) { create(:recurring_task, :daily, user: user, title: 'Daily Task', occurrences_created: 5) }
      let!(:weekly_task) { create(:recurring_task, :weekly, user: user, title: 'Weekly Task', occurrences_created: 2) }

      it 'displays all recurring tasks' do
        visit recurring_tasks_path
        
        expect(page).to have_text('Daily Task')
        expect(page).to have_text('Weekly Task')
        expect(page).to have_text('Tasks generated: 5')
        expect(page).to have_text('Tasks generated: 2')
      end

      it 'shows recurring task descriptions' do
        visit recurring_tasks_path
        
        expect(page).to have_text('Every day')
        expect(page).to have_text('Every week on Monday')
      end

      it 'shows task count in header' do
        visit recurring_tasks_path
        
        expect(page).to have_text('2 recurring tasks')
      end
    end
  end

  describe 'Modal step navigation' do
    before do
      visit recurring_tasks_path
      click_button 'New Repeating To-Do'
    end

    it 'navigates between steps correctly' do
      # Should start on step 1
      expect(page).to have_css('#recurring-step-1', visible: true)
      expect(page).not_to have_css('#recurring-step-2', visible: true)
      
      # Configure recurring options and continue
      select 'Daily', from: 'recurring-type'
      click_button 'Continue'
      
      # Should be on step 2
      expect(page).not_to have_css('#recurring-step-1', visible: true)
      expect(page).to have_css('#recurring-step-2', visible: true)
      
      # Should have Back button
      expect(page).to have_button('Back')
      
      # Go back to step 1
      click_button 'Back'
      
      expect(page).to have_css('#recurring-step-1', visible: true)
      expect(page).not_to have_css('#recurring-step-2', visible: true)
    end
  end

  describe 'Dynamic form updates' do
    before do
      visit recurring_tasks_path
      click_button 'New Repeating To-Do'
    end

    it 'shows correct fields for different recurring types' do
      # Daily
      select 'Daily', from: 'recurring-type'
      expect(page).to have_css('#daily-options', visible: true)
      expect(page).not_to have_css('#weekly-options', visible: true)
      
      # Weekly
      select 'Weekly', from: 'recurring-type'
      expect(page).to have_css('#weekly-options', visible: true)
      expect(page).not_to have_css('#daily-options', visible: true)
      
      # Monthly
      select 'Monthly', from: 'recurring-type'
      expect(page).to have_css('#monthly-options', visible: true)
      
      # After completion
      select 'After completion', from: 'recurring-type'
      expect(page).to have_css('#after-completion-options', visible: true)
    end

    it 'updates preview text dynamically' do
      select 'Daily', from: 'recurring-type'
      fill_in 'daily-number', with: '2'
      
      # Preview should update
      expect(page).to have_text('Every 2 days')
    end
  end
end 