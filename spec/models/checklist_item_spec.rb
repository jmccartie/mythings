require 'rails_helper'

RSpec.describe ChecklistItem, type: :model do
  describe 'validations' do
    it 'validates presence of content' do
      item = build(:checklist_item, content: nil)
      expect(item).not_to be_valid
      expect(item.errors[:content]).to include("can't be blank")
    end
    
    it 'validates presence of position' do
      item = build(:checklist_item, position: nil)
      item.valid?
      expect(item.position).to be_present
    end
  end

  describe 'associations' do
    it 'belongs to task' do
      item = create(:checklist_item)
      expect(item.task).to be_present
      expect(item.task).to be_a(Task)
    end
  end

  describe 'scopes' do
    let(:task) { create(:task) }
    let!(:item1) { create(:checklist_item, task: task, position: 2, completed: false) }
    let!(:item2) { create(:checklist_item, task: task, position: 1, completed: true) }
    let!(:item3) { create(:checklist_item, task: task, position: 3, completed: false) }

    describe '.ordered' do
      it 'returns checklist items ordered by position' do
        expect(task.checklist_items.ordered).to eq([item2, item1, item3])
      end
    end

    describe '.completed' do
      it 'returns only completed checklist items' do
        expect(task.checklist_items.completed).to eq([item2])
      end
    end

    describe '.active' do
      it 'returns only active (not completed) checklist items' do
        expect(task.checklist_items.active).to contain_exactly(item1, item3)
      end
    end
  end

  describe 'callbacks' do
    describe 'before_validation on create' do
      let(:task) { create(:task) }

      describe '#set_position' do
        context 'when no position is set' do
          it 'sets position to 1 for first checklist item' do
            item = build(:checklist_item, task: task, position: nil)
            item.valid?
            expect(item.position).to eq(1)
          end

          it 'sets position to next available for subsequent items' do
            create(:checklist_item, task: task, position: 1)
            create(:checklist_item, task: task, position: 2)
            
            item = build(:checklist_item, task: task, position: nil)
            item.valid?
            expect(item.position).to eq(3)
          end
        end

        context 'when position is already set' do
          it 'does not change the position' do
            item = build(:checklist_item, task: task, position: 5)
            item.valid?
            expect(item.position).to eq(5)
          end
        end
      end
    end
  end

  describe 'instance methods' do
    let(:checklist_item) { create(:checklist_item, completed: false) }

    describe '#complete!' do
      it 'marks the checklist item as completed' do
        expect { checklist_item.complete! }.to change { checklist_item.reload.completed }.from(false).to(true)
      end

      it 'persists the change to the database' do
        checklist_item.complete!
        expect(checklist_item.reload.completed).to be true
      end
    end

    describe '#incomplete!' do
      let(:completed_item) { create(:checklist_item, completed: true) }

      it 'marks the checklist item as not completed' do
        expect { completed_item.incomplete! }.to change { completed_item.reload.completed }.from(true).to(false)
      end

      it 'persists the change to the database' do
        completed_item.incomplete!
        expect(completed_item.reload.completed).to be false
      end
    end
  end

  describe 'factory' do
    it 'has a valid factory' do
      checklist_item = build(:checklist_item)
      expect(checklist_item).to be_valid
    end

    it 'creates a checklist item with valid attributes' do
      checklist_item = create(:checklist_item)
      expect(checklist_item.content).to be_present
      expect(checklist_item.position).to be_present
      expect(checklist_item.task).to be_present
      expect(checklist_item.completed).to be_in([true, false])
    end
  end

  describe 'position assignment for different tasks' do
    let(:task1) { create(:task) }
    let(:task2) { create(:task) }

    it 'assigns positions independently for different tasks' do
      item1 = create(:checklist_item, task: task1, position: nil)
      item2 = create(:checklist_item, task: task2, position: nil)
      
      expect(item1.position).to eq(1)
      expect(item2.position).to eq(1)
    end

    it 'continues position sequence within the same task' do
      create(:checklist_item, task: task1, position: 1)
      item2 = create(:checklist_item, task: task1, position: nil)
      
      expect(item2.position).to eq(2)
    end
  end

  describe 'completion state' do
    it 'defaults to not completed' do
      item = create(:checklist_item)
      expect(item.completed).to be false
    end

    it 'can be created as completed' do
      item = create(:checklist_item, completed: true)
      expect(item.completed).to be true
    end
  end
end 