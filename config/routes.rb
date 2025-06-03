Rails.application.routes.draw do
  devise_for :users, controllers: {
    registrations: 'users/registrations'
  }
  
  # API Routes
  namespace :api do
    # User routes
    get "users/timezones", to: "users#timezones"
    
    # Task routes
    get "tasks/today", to: "tasks#today"
    get "tasks/upcoming", to: "tasks#upcoming"
    get "tasks/anytime", to: "tasks#anytime"
    get "tasks/someday", to: "tasks#someday"
    get "tasks/completed", to: "tasks#completed"
    get "tasks/trash", to: "tasks#trash"
    
    resources :tasks do
      member do
        patch :complete
        patch :incomplete
        patch :move_to_trash
        patch :restore
        patch :update_area
      end
      collection do
        patch :update_positions
        delete :empty_trash
      end
    end
    
    resources :areas do
      collection do
        patch :update_positions
      end
      member do
        get :tasks, to: "tasks#area_tasks"
      end
    end
    
    resources :recurring_tasks
  end
  
  # SPA Routes - All main app routes serve the SPA
  root "spa#index"
  get "today", to: "spa#index"
  get "upcoming", to: "spa#index"
  get "anytime", to: "spa#index"
  get "someday", to: "spa#index"
  get "completed", to: "spa#index"
  get "trash", to: "spa#index"
  get "logbook", to: "spa#index"
  get "recurring_tasks", to: "spa#index"
  get "areas/:id", to: "spa#index"
  
  # Legacy routes for backward compatibility (redirect to SPA)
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
  
  resources :recurring_tasks
  delete "empty_trash", to: "tasks#empty_trash"
  
  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Render dynamic PWA files from app/views/pwa/* (remember to link manifest in application.html.erb)
  # get "manifest" => "rails/pwa#manifest", as: :pwa_manifest
  # get "service-worker" => "rails/pwa#service_worker", as: :pwa_service_worker

  # Defines the root path route ("/")
  # root "posts#index"
end
