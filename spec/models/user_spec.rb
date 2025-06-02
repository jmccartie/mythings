require 'rails_helper'

RSpec.describe User, type: :model do
  describe 'validations' do
    it { should validate_presence_of(:name) }
    it { should validate_presence_of(:email) }
    it { should validate_uniqueness_of(:email).case_insensitive }
    it { should validate_presence_of(:password) }
    it { should validate_length_of(:password).is_at_least(6) }
  end

  describe 'associations' do
    it { should have_many(:areas).dependent(:destroy) }
    it { should have_many(:tasks).dependent(:destroy) }
    it { should have_many(:recurring_tasks).dependent(:destroy) }
  end

  describe 'devise modules' do
    it 'includes database_authenticatable' do
      expect(User.devise_modules).to include(:database_authenticatable)
    end

    it 'includes registerable' do
      expect(User.devise_modules).to include(:registerable)
    end

    it 'includes recoverable' do
      expect(User.devise_modules).to include(:recoverable)
    end

    it 'includes rememberable' do
      expect(User.devise_modules).to include(:rememberable)
    end

    it 'includes validatable' do
      expect(User.devise_modules).to include(:validatable)
    end
  end

  describe 'factory' do
    it 'has a valid factory' do
      user = build(:user)
      expect(user).to be_valid
    end

    it 'creates a user with valid attributes' do
      user = create(:user)
      expect(user.name).to be_present
      expect(user.email).to be_present
      expect(user.encrypted_password).to be_present
    end
  end

  describe 'dependent destroy' do
    let(:user) { create(:user) }

    it 'destroys associated areas when user is destroyed' do
      area = create(:area, user: user)
      expect { user.destroy }.to change { Area.count }.by(-1)
    end

    it 'destroys associated tasks when user is destroyed' do
      task = create(:task, user: user)
      expect { user.destroy }.to change { Task.count }.by(-1)
    end

    it 'destroys associated recurring_tasks when user is destroyed' do
      recurring_task = create(:recurring_task, user: user)
      expect { user.destroy }.to change { RecurringTask.count }.by(-1)
    end
  end
end 