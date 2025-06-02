require 'rails_helper'

RSpec.describe RecurringTasksController, type: :request do
  let(:user) { create(:user) }
  let(:area) { create(:area, user: user) }

  describe 'GET #index' do
    let!(:recurring_task1) { create(:recurring_task, user: user, title: 'First Task') }
    let!(:recurring_task2) { create(:recurring_task, user: user, title: 'Second Task') }
    let!(:other_user_task) { create(:recurring_task, title: 'Other User Task') }

    context 'when user is signed in' do
      before { sign_in user }

      it 'returns successful response' do
        get recurring_tasks_path
        expect(response).to have_http_status(:success)
      end

      it 'renders the index template' do
        get recurring_tasks_path
        expect(response).to render_template(:index)
      end

      it 'includes user recurring tasks in response body' do
        get recurring_tasks_path
        expect(response.body).to include('First Task')
        expect(response.body).to include('Second Task')
      end

      it 'does not include other users recurring tasks in response body' do
        get recurring_tasks_path
        expect(response.body).not_to include('Other User Task')
      end
    end

    context 'when user is not signed in' do
      it 'redirects to sign in page' do
        get recurring_tasks_path
        expect(response).to redirect_to(new_user_session_path)
      end
    end
  end

  describe 'GET #show' do
    let(:recurring_task) { create(:recurring_task, user: user) }

    context 'when user is signed in' do
      before { sign_in user }

      context 'JSON request' do
        it 'returns JSON response' do
          get recurring_task_path(recurring_task), headers: { 'Accept' => 'application/json' }
          expect(response).to have_http_status(:success)
          expect(response.content_type).to include('application/json')
        end

        it 'returns recurring task data' do
          get recurring_task_path(recurring_task), headers: { 'Accept' => 'application/json' }
          json_response = JSON.parse(response.body)
          expect(json_response['id']).to eq(recurring_task.id)
          expect(json_response['title']).to eq(recurring_task.title)
        end
      end

      context 'when recurring task belongs to another user' do
        let(:other_user) { create(:user) }
        let(:other_recurring_task) { create(:recurring_task, user: other_user) }

        it 'returns 404 for other users recurring tasks' do
          get recurring_task_path(other_recurring_task)
          expect(response).to have_http_status(:not_found)
        end
      end
    end
  end

  describe 'POST #create' do
    let(:valid_attributes) do
      {
        title: 'New Recurring Task',
        notes: 'Some notes',
        area_id: area.id,
        recurring_type: 'daily',
        interval: 1,
        start_date: Date.current,
        ends_type: 'never'
      }
    end

    let(:invalid_attributes) do
      {
        title: '',
        recurring_type: 'invalid'
      }
    end

    context 'when user is signed in' do
      before { sign_in user }

      context 'with valid attributes' do
        it 'creates a new recurring task' do
          expect {
            post recurring_tasks_path, params: { recurring_task: valid_attributes }, headers: { 'Accept' => 'application/json' }
          }.to change(RecurringTask, :count).by(1)
        end

        it 'generates the first task for non-after_completion types' do
          expect {
            post recurring_tasks_path, params: { recurring_task: valid_attributes }, headers: { 'Accept' => 'application/json' }
          }.to change(Task, :count).by(1)
        end

        it 'returns success JSON response' do
          post recurring_tasks_path, params: { recurring_task: valid_attributes }, headers: { 'Accept' => 'application/json' }
          expect(response).to have_http_status(:success)
          
          json_response = JSON.parse(response.body)
          expect(json_response['success']).to be true
          expect(json_response['message']).to include('successfully')
        end

        it 'assigns the recurring task to the current user' do
          post recurring_tasks_path, params: { recurring_task: valid_attributes }, headers: { 'Accept' => 'application/json' }
          recurring_task = RecurringTask.last
          expect(recurring_task.user).to eq(user)
        end
      end

      context 'with after_completion type' do
        let(:after_completion_attributes) do
          valid_attributes.merge(
            recurring_type: 'after_completion',
            unit: 'week',
            start_date: nil
          )
        end

        it 'does not generate the first task' do
          expect {
            post recurring_tasks_path, params: { recurring_task: after_completion_attributes }, headers: { 'Accept' => 'application/json' }
          }.not_to change(Task, :count)
        end
      end

      context 'with invalid attributes' do
        it 'does not create a recurring task' do
          expect {
            post recurring_tasks_path, params: { recurring_task: invalid_attributes }, headers: { 'Accept' => 'application/json' }
          }.not_to change(RecurringTask, :count)
        end

        it 'returns error JSON response' do
          post recurring_tasks_path, params: { recurring_task: invalid_attributes }, headers: { 'Accept' => 'application/json' }
          expect(response).to have_http_status(:unprocessable_entity)
          
          json_response = JSON.parse(response.body)
          expect(json_response['success']).to be false
          expect(json_response['errors']).to be_present
        end
      end
    end
  end

  describe 'PATCH #update' do
    let(:recurring_task) { create(:recurring_task, user: user, title: 'Original Title') }
    let(:valid_update_attributes) { { title: 'Updated Title' } }
    let(:invalid_update_attributes) { { title: '' } }

    context 'when user is signed in' do
      before { sign_in user }

      context 'with valid attributes' do
        it 'updates the recurring task' do
          patch recurring_task_path(recurring_task), params: { recurring_task: valid_update_attributes }, headers: { 'Accept' => 'application/json' }
          recurring_task.reload
          expect(recurring_task.title).to eq('Updated Title')
        end

        it 'returns success JSON response' do
          patch recurring_task_path(recurring_task), params: { recurring_task: valid_update_attributes }, headers: { 'Accept' => 'application/json' }
          expect(response).to have_http_status(:success)
          
          json_response = JSON.parse(response.body)
          expect(json_response['success']).to be true
        end
      end

      context 'with invalid attributes' do
        it 'does not update the recurring task' do
          patch recurring_task_path(recurring_task), params: { recurring_task: invalid_update_attributes }, headers: { 'Accept' => 'application/json' }
          recurring_task.reload
          expect(recurring_task.title).to eq('Original Title')
        end

        it 'returns error JSON response' do
          patch recurring_task_path(recurring_task), params: { recurring_task: invalid_update_attributes }, headers: { 'Accept' => 'application/json' }
          expect(response).to have_http_status(:unprocessable_entity)
          
          json_response = JSON.parse(response.body)
          expect(json_response['success']).to be false
        end
      end
    end
  end

  describe 'DELETE #destroy' do
    let!(:recurring_task) { create(:recurring_task, user: user) }
    let!(:generated_task) { create(:task, recurring_task: recurring_task, user: user) }

    context 'when user is signed in' do
      before { sign_in user }

      it 'deletes the recurring task' do
        expect {
          delete recurring_task_path(recurring_task)
        }.to change(RecurringTask, :count).by(-1)
      end

      it 'deletes all generated tasks' do
        expect {
          delete recurring_task_path(recurring_task)
        }.to change(Task, :count).by(-1)
      end

      it 'redirects to recurring tasks index' do
        delete recurring_task_path(recurring_task)
        expect(response).to redirect_to(recurring_tasks_path)
      end
    end
  end
end 