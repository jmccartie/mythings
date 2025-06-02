Rails.application.routes.draw do
  devise_for :users, controllers: {
    registrations: 'users/registrations'
  }
  root "tasks#today"
  
  # Smart lists (Things-style)
  get "today", to: "tasks#today"
  get "upcoming", to: "tasks#upcoming"
  get "anytime", to: "tasks#anytime"
  get "someday", to: "tasks#someday"
  get "completed", to: "tasks#completed"
  
  # Logbook and Trash (Things-style)
  get "logbook", to: "tasks#logbook"
  get "trash", to: "tasks#trash"
  delete "empty_trash", to: "tasks#empty_trash"
  
  # Recurring tasks
  resources :recurring_tasks
  
  resources :areas, except: [:index] do
    resources :tasks, except: [:index]
    collection do
      patch :update_positions
    end
  end
  
  resources :tasks, except: [:index] do
    member do
      patch :complete
      patch :incomplete
      delete :move_to_trash
      patch :restore
      patch :update_area
    end
    collection do
      patch :update_positions
    end
    
    resources :checklist_items, except: [:index, :show, :new, :edit] do
      member do
        patch :complete
        patch :incomplete
        patch :update_position
      end
    end
  end
  
  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Render dynamic PWA files from app/views/pwa/* (remember to link manifest in application.html.erb)
  # get "manifest" => "rails/pwa#manifest", as: :pwa_manifest
  # get "service-worker" => "rails/pwa#service_worker", as: :pwa_service_worker

  # Defines the root path route ("/")
  # root "posts#index"
end
