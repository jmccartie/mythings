class Users::RegistrationsController < Devise::RegistrationsController
  # Override update to handle JSON requests without requiring current_password for name/timezone
  def update
    self.resource = resource_class.to_adapter.get!(send(:"current_#{resource_name}").to_key)
    prev_unconfirmed_email = resource.unconfirmed_email if resource.respond_to?(:unconfirmed_email)

    # For JSON requests updating only name/timezone, don't require current_password
    if request.format.json? && params[:user][:current_password].blank?
      # Only allow name and timezone updates without password
      allowed_params = params.require(:user).permit(:name, :timezone)
      
      if resource.update(allowed_params)
        render json: { 
          message: 'Settings updated successfully',
          user: {
            id: resource.id,
            name: resource.name,
            email: resource.email,
            timezone: resource.timezone
          }
        }
      else
        render json: { 
          errors: resource.errors.full_messages 
        }, status: :unprocessable_entity
      end
    else
      # Standard Devise update flow for HTML requests or password changes
      resource_updated = update_resource(resource, account_update_params)
      yield resource if block_given?
      
      if resource_updated
        set_flash_message_for_update(resource, prev_unconfirmed_email)
        bypass_sign_in resource, scope: resource_name if sign_in_after_change_password?

        respond_to do |format|
          format.html { redirect_to after_update_path_for(resource) }
          format.json { 
            render json: { 
              message: 'Account updated successfully',
              user: {
                id: resource.id,
                name: resource.name,
                email: resource.email,
                timezone: resource.timezone
              }
            }
          }
        end
      else
        clean_up_passwords resource
        set_minimum_password_length
        
        respond_to do |format|
          format.html { render :edit, status: :unprocessable_entity }
          format.json { 
            render json: { 
              errors: resource.errors.full_messages 
            }, status: :unprocessable_entity
          }
        end
      end
    end
  end

  private

  def account_update_params
    params.require(:user).permit(:name, :email, :password, :password_confirmation, :current_password, :timezone)
  end
end 