RSpec.configure do |config|
  # For controller specs
  config.include Devise::Test::ControllerHelpers, type: :controller
  
  # For request specs
  config.include Devise::Test::IntegrationHelpers, type: :request
  
  # For system specs
  config.include Devise::Test::IntegrationHelpers, type: :system
end 