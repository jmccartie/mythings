// When Date Picker functionality
window.WhenDatePicker = {
  init: function() {
    document.querySelectorAll('.when-date-picker-container').forEach(container => {
      this.initializePicker(container);
    });
  },

  initializePicker: function(container) {
    const whenButton = container.querySelector('.when-button');
    const whenButtonText = container.querySelector('.when-button-text');
    const whenDropdown = container.querySelector('.when-dropdown');
    const whenDateField = container.querySelector('.when-date-field');
    const todayButton = container.querySelector('.today-button');
    const somedayButton = container.querySelector('.someday-button');
    
    // Exit if elements don't exist
    if (!whenButton || !whenButtonText || !whenDropdown || !whenDateField) {
      return;
    }
    
    // Set initial state
    const currentValue = container.dataset.currentValue;
    if (currentValue) {
      whenDateField.value = currentValue;
    } else {
      whenDateField.value = this.getTodayString();
    }
    this.updateButtonText(whenButtonText, whenDateField);
    
    // Toggle dropdown when button is clicked
    whenButton.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      // Close other dropdowns first
      this.closeAllDropdowns();
      
      if (whenDropdown.style.display === 'none') {
        whenDropdown.style.display = 'block';
        whenButton.style.borderColor = '#007aff';
      } else {
        whenDropdown.style.display = 'none';
        whenButton.style.borderColor = '#d1d1d6';
      }
    });
    
    // Handle date field changes
    whenDateField.addEventListener('change', () => {
      this.updateButtonText(whenButtonText, whenDateField);
      this.closeDropdown(container);
    });
    
    // Handle today button
    todayButton.addEventListener('click', (e) => {
      e.preventDefault();
      whenDateField.value = this.getTodayString();
      this.updateButtonText(whenButtonText, whenDateField);
      this.closeDropdown(container);
    });
    
    // Handle someday button
    somedayButton.addEventListener('click', (e) => {
      e.preventDefault();
      whenDateField.value = '';
      this.updateButtonText(whenButtonText, whenDateField);
      this.closeDropdown(container);
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!container.contains(e.target)) {
        this.closeDropdown(container);
      }
    });
  },

  updateButtonText: function(buttonText, dateField) {
    if (dateField.value) {
      const selectedDate = dateField.value; // This is in YYYY-MM-DD format
      const todayString = this.getTodayString();
      const tomorrowString = this.getTomorrowString();
      
      // Compare date strings directly
      if (selectedDate === todayString) {
        buttonText.textContent = 'Today';
      } else if (selectedDate === tomorrowString) {
        buttonText.textContent = 'Tomorrow';
      } else {
        // Format as "Mon, Dec 25" or similar
        const date = new Date(selectedDate + 'T12:00:00'); // Use noon to avoid timezone issues
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        buttonText.textContent = date.toLocaleDateString('en-US', options);
      }
    } else {
      buttonText.textContent = 'Someday';
    }
  },

  closeDropdown: function(container) {
    const whenDropdown = container.querySelector('.when-dropdown');
    const whenButton = container.querySelector('.when-button');
    
    if (whenDropdown && whenButton) {
      whenDropdown.style.display = 'none';
      whenButton.style.borderColor = '#d1d1d6';
    }
  },

  closeAllDropdowns: function() {
    document.querySelectorAll('.when-date-picker-container').forEach(container => {
      this.closeDropdown(container);
    });
  },

  getTodayString: function() {
    const today = new Date();
    return today.toISOString().split('T')[0];
  },

  getTomorrowString: function() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  }
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  WhenDatePicker.init();
});

// Re-initialize when content is dynamically added
window.addEventListener('pageshow', function(event) {
  setTimeout(function() {
    WhenDatePicker.init();
  }, 50);
}); 