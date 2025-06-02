import React from 'react';
import { createRoot } from 'react-dom/client';
import QuickAddForm from './components/QuickAddForm';
import WhenDatePicker from './components/WhenDatePicker';

// Component registry
const components = {
  QuickAddForm
};

// Initialize Quick Add Form
function initializeQuickAddForm() {
  const container = document.getElementById('quick-add-form-react');
  if (container && !container.hasAttribute('data-react-initialized')) {
    container.setAttribute('data-react-initialized', 'true');
    const root = createRoot(container);
    root.render(<QuickAddForm />);
  }
}

// Initialize When Date Pickers
function initializeWhenDatePickers() {
  // Find all when date picker containers that haven't been converted to React yet
  const containers = document.querySelectorAll('.when-date-picker-container:not([data-react-initialized])');
  
  containers.forEach(container => {
    // Extract data from the container
    const fieldName = container.dataset.fieldName;
    const currentValue = container.dataset.currentValue;
    const labelElement = container.querySelector('.form-label, small');
    const labelText = labelElement ? labelElement.textContent.trim() : '';
    const helpElement = container.querySelector('small:last-child');
    const helpText = helpElement && helpElement !== labelElement ? helpElement.textContent.trim() : '';
    
    // Preserve the original Rails form field
    const originalFormField = container.querySelector(`input[name*="${fieldName}"]`);
    let preservedFormField = null;
    
    if (originalFormField) {
      // Clone the form field to preserve it
      preservedFormField = originalFormField.cloneNode(true);
      preservedFormField.style.display = 'none'; // Hide it but keep it in the form
    }
    
    // Determine variant based on styling
    const button = container.querySelector('.when-button');
    const isInline = button && button.style.fontSize === '12px';
    const variant = isInline ? 'inline' : 'regular';
    
    // Get container styles
    const containerStyle = container.getAttribute('style') ? 
      container.getAttribute('style').split(';').reduce((acc, style) => {
        const [key, value] = style.split(':').map(s => s.trim());
        if (key && value) {
          const camelKey = key.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
          acc[camelKey] = value;
        }
        return acc;
      }, {}) : {};

    // Create a new container for React
    const reactContainer = document.createElement('div');
    container.parentNode.insertBefore(reactContainer, container);
    
    // Add the preserved form field to the React container
    if (preservedFormField) {
      reactContainer.appendChild(preservedFormField);
    }
    
    // Mark as initialized and hide original
    container.setAttribute('data-react-initialized', 'true');
    container.style.display = 'none';
    
    // Render React component
    const root = createRoot(reactContainer);
    root.render(
      <WhenDatePicker
        fieldName={fieldName}
        labelText={labelText}
        currentValue={currentValue}
        helpText={helpText}
        variant={variant}
        containerStyle={containerStyle}
        onChange={(value) => {
          // Update the preserved form field
          if (preservedFormField) {
            preservedFormField.value = value;
            preservedFormField.dispatchEvent(new Event('change', { bubbles: true }));
          }
          
          // Fallback: update any other form field with this name
          const formField = document.querySelector(`input[name*="${fieldName}"]:not([data-react-preserved])`);
          if (formField) {
            formField.value = value;
            formField.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }}
      />
    );
    
    // Mark the preserved field
    if (preservedFormField) {
      preservedFormField.setAttribute('data-react-preserved', 'true');
    }
  });
}

// Initialize generic React components from registry
function initializeGenericComponents() {
  // Find all elements with data-react-component attribute that haven't been initialized
  const componentElements = document.querySelectorAll('[data-react-component]:not([data-react-initialized])');
  
  componentElements.forEach(element => {
    const componentName = element.getAttribute('data-react-component');
    
    const Component = components[componentName];
    
    if (Component) {
      // Get props from data attributes
      const props = {};
      Array.from(element.attributes).forEach(attr => {
        if (attr.name.startsWith('data-react-props-')) {
          const propName = attr.name.replace('data-react-props-', '');
          props[propName] = attr.value;
        }
      });
      
      // Mark as initialized
      element.setAttribute('data-react-initialized', 'true');
      
      // Create root and render component
      const root = createRoot(element);
      root.render(React.createElement(Component, props));
    } else {
      console.warn(`React component "${componentName}" not found`);
    }
  });
}

// Initialize all React components
function initializeReactComponents() {
  initializeQuickAddForm();
  initializeWhenDatePickers();
  initializeGenericComponents();
}

// Function to manually re-initialize React components (for dynamic content)
function reinitializeReactComponents() {
  // Only initialize new components that haven't been initialized yet
  initializeWhenDatePickers();
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', initializeReactComponents);

// Re-initialize on page navigation (for Turbo/dynamic content)
window.addEventListener('pageshow', function(event) {
  setTimeout(initializeReactComponents, 50);
});

// Re-initialize when content is dynamically added
document.addEventListener('turbo:load', initializeReactComponents);

// Export for manual initialization if needed
window.initializeReactComponents = initializeReactComponents;
window.reinitializeReactComponents = reinitializeReactComponents; 