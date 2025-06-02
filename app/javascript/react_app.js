import React from 'react';
import { createRoot } from 'react-dom/client';
import QuickAddForm from './components/QuickAddForm';
import WhenDatePicker from './components/WhenDatePicker';
import TaskList from './components/TaskList';
import Checklist from './components/Checklist';
import UserInfo from './components/UserInfo';

// Component registry
const components = {
  QuickAddForm,
  TaskList,
  Checklist,
  UserInfo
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

// Initialize Task Lists
function initializeTaskLists() {
  const containers = document.querySelectorAll('.task-list-react:not([data-react-initialized])');
  
  containers.forEach(container => {
    // Get data from script tag instead of data attributes
    const dataScript = document.getElementById('task-list-data');
    if (!dataScript) {
      console.error('Task list data script not found');
      return;
    }
    
    try {
      const data = JSON.parse(dataScript.textContent);
      const { taskGroups, listName, areas, currentArea } = data;
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
      
      // Mark as initialized
      container.setAttribute('data-react-initialized', 'true');
      
      // Create root and render component
      const root = createRoot(container);
      root.render(
        <TaskList
          initialTaskGroups={taskGroups}
          listName={listName}
          areas={areas}
          currentArea={currentArea}
          csrfToken={csrfToken}
        />
      );
    } catch (error) {
      console.error('Error initializing TaskList:', error);
      console.error('Script content:', dataScript?.textContent);
    }
  });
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

// Initialize Checklists
function initializeChecklists() {
  const containers = document.querySelectorAll('.checklist-container:not([data-react-initialized])');
  
  containers.forEach(container => {
    const taskId = container.dataset.taskId || 'new';
    
    // Extract existing checklist items from the DOM
    const existingItems = [];
    const itemElements = container.querySelectorAll('.checklist-item');
    
    itemElements.forEach((itemElement, index) => {
      const idField = itemElement.querySelector('input[name*="[id]"]');
      const contentField = itemElement.querySelector('input[name*="[content]"], .checklist-input');
      const completedField = itemElement.querySelector('input[name*="[completed]"], .checklist-completed-field');
      const positionField = itemElement.querySelector('input[name*="[position]"]');
      const destroyField = itemElement.querySelector('input[name*="[_destroy]"], .destroy-field');
      
      // Skip if marked for destruction
      if (destroyField && destroyField.value === '1') return;
      
      const item = {
        id: idField ? idField.value : null,
        content: contentField ? (contentField.value || contentField.textContent || '') : '',
        completed: completedField ? (completedField.value === 'true' || completedField.checked) : false,
        position: positionField ? parseInt(positionField.value) : index,
        _destroy: false
      };
      
      // Only add items with content or existing IDs
      if (item.content.trim() || item.id) {
        existingItems.push(item);
      }
    });
    
    // Sort by position
    existingItems.sort((a, b) => a.position - b.position);
    
    // Mark as initialized
    container.setAttribute('data-react-initialized', 'true');
    
    // Clear existing content
    container.innerHTML = '';
    
    // Create root and render component
    const root = createRoot(container);
    root.render(
      <Checklist
        taskId={taskId}
        initialItems={existingItems}
        fieldName="task[checklist_items_attributes]"
      />
    );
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
      
      // Handle special data attributes for specific components
      Array.from(element.attributes).forEach(attr => {
        if (attr.name.startsWith('data-') && attr.name !== 'data-react-component' && attr.name !== 'data-react-initialized') {
          const propName = attr.name.replace('data-', '').replace(/-([a-z])/g, (g) => g[1].toUpperCase());
          
          // Try to parse JSON for complex data
          try {
            props[propName] = JSON.parse(attr.value);
          } catch (e) {
            // If not JSON, use as string
            props[propName] = attr.value;
          }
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
  initializeTaskLists();
  initializeWhenDatePickers();
  initializeChecklists();
  initializeGenericComponents();
}

// Function to manually re-initialize React components (for dynamic content)
function reinitializeReactComponents() {
  // Only initialize new components that haven't been initialized yet
  initializeWhenDatePickers();
  initializeTaskLists();
  initializeChecklists();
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