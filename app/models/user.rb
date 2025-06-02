class User < ApplicationRecord
  # Include default devise modules. Others available are:
  # :confirmable, :lockable, :timeoutable, :trackable and :omniauthable
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable
         
  validates :name, presence: true
         
  has_many :areas, dependent: :destroy
  has_many :tasks, dependent: :destroy
  has_many :recurring_tasks, dependent: :destroy
end
