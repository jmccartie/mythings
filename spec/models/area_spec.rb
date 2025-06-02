require 'rails_helper'

RSpec.describe Area, type: :model do
  describe 'validations' do
    subject { build(:area) }
    
    it { should validate_presence_of(:name) }
    it { should validate_uniqueness_of(:name).scoped_to(:user_id) }
    it { should validate_uniqueness_of(:position).scoped_to(:user_id) }
    
    it 'validates presence of position' do
      area = build(:area, position: nil)
      area.valid?
      expect(area.position).to be_present
    end
    
    it 'validates presence of color' do
      area = build(:area, color: nil)
      area.valid?
      expect(area.color).to be_present
    end
  end

  describe 'associations' do
    it 'belongs to user' do
      area = create(:area)
      expect(area.user).to be_present
      expect(area.user).to be_a(User)
    end
    
    it { should have_many(:tasks).dependent(:destroy) }
  end

  describe 'scopes' do
    let(:user) { create(:user) }
    let!(:area1) { create(:area, user: user, position: 2) }
    let!(:area2) { create(:area, user: user, position: 1) }
    let!(:area3) { create(:area, user: user, position: 3) }

    describe '.ordered' do
      it 'returns areas ordered by position' do
        expect(user.areas.ordered).to eq([area2, area1, area3])
      end
    end
  end

  describe 'callbacks' do
    describe 'before_validation on create' do
      let(:user) { create(:user) }

      describe '#set_position' do
        context 'when no position is set' do
          it 'sets position to 1 for first area' do
            area = build(:area, user: user, position: nil)
            area.valid?
            expect(area.position).to eq(1)
          end

          it 'sets position to next available for subsequent areas' do
            create(:area, user: user, position: 1)
            create(:area, user: user, position: 2)
            
            area = build(:area, user: user, position: nil)
            area.valid?
            expect(area.position).to eq(3)
          end
        end

        context 'when position is already set' do
          it 'does not change the position' do
            area = build(:area, user: user, position: 5)
            area.valid?
            expect(area.position).to eq(5)
          end
        end
      end

      describe '#set_default_color' do
        context 'when no color is set' do
          it 'sets default color to #007aff' do
            area = build(:area, user: user, color: nil)
            area.valid?
            expect(area.color).to eq('#007aff')
          end
        end

        context 'when color is already set' do
          it 'does not change the color' do
            area = build(:area, user: user, color: '#ff0000')
            area.valid?
            expect(area.color).to eq('#ff0000')
          end
        end
      end
    end
  end

  describe 'factory' do
    it 'has a valid factory' do
      area = build(:area)
      expect(area).to be_valid
    end

    it 'creates an area with valid attributes' do
      area = create(:area)
      expect(area.name).to be_present
      expect(area.position).to be_present
      expect(area.color).to be_present
      expect(area.user).to be_present
    end
  end

  describe 'dependent destroy' do
    let(:area) { create(:area) }

    it 'destroys associated tasks when area is destroyed' do
      task = create(:task, area: area, user: area.user)
      expect { area.destroy }.to change { Task.count }.by(-1)
    end
  end

  describe 'uniqueness validations' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }

    it 'allows same name for different users' do
      create(:area, user: user, name: 'Work')
      area = build(:area, user: other_user, name: 'Work')
      expect(area).to be_valid
    end

    it 'allows same position for different users' do
      create(:area, user: user, position: 1)
      area = build(:area, user: other_user, position: 1)
      expect(area).to be_valid
    end

    it 'does not allow same name for same user' do
      create(:area, user: user, name: 'Work')
      area = build(:area, user: user, name: 'Work')
      expect(area).not_to be_valid
      expect(area.errors[:name]).to include('has already been taken')
    end

    it 'does not allow same position for same user' do
      create(:area, user: user, position: 1)
      area = build(:area, user: user, position: 1)
      expect(area).not_to be_valid
      expect(area.errors[:position]).to include('has already been taken')
    end
  end
end 