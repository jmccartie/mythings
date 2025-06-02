import React, { useState, useEffect, useRef } from 'react';

const WhenDatePicker = ({ 
  fieldName, 
  labelText, 
  currentValue, 
  helpText, 
  variant = 'regular', // 'regular' or 'inline'
  containerStyle = {},
  onChange 
}) => {
  // Helper functions defined first so they can be used throughout the component
  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getTomorrowString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const day = String(tomorrow.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatButtonText = (dateValue) => {
    if (!dateValue) {
      return 'Someday';
    }

    const todayString = getTodayString();
    const tomorrowString = getTomorrowString();

    if (dateValue === todayString) {
      return 'Today';
    } else if (dateValue === tomorrowString) {
      return 'Tomorrow';
    } else {
      // Format as "Mon, Dec 25" or similar
      // Parse the date string manually to avoid timezone issues
      const [year, month, day] = dateValue.split('-').map(Number);
      const date = new Date(year, month - 1, day); // month is 0-indexed
      const options = { weekday: 'short', month: 'short', day: 'numeric' };
      return date.toLocaleDateString('en-US', options);
    }
  };

  // Initialize with proper date logic
  const getInitialDate = () => {
    const todayString = getTodayString();
    
    if (!currentValue) {
      return todayString;
    }
    
    // If currentValue exists, use it (for editing existing tasks)
    // But validate it's not obviously wrong for new tasks
    
    // If the form is for a new task and currentValue is tomorrow or later,
    // it's probably a timezone issue, so use today instead
    if (currentValue > todayString) {
      return todayString;
    }
    
    return currentValue;
  };

  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(getInitialDate());
  const containerRef = useRef(null);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Update parent form when date changes
  useEffect(() => {
    if (onChange) {
      onChange(selectedDate);
    }
    
    // Update the hidden form field
    const hiddenField = document.querySelector(`input[name*="${fieldName}"]`);
    if (hiddenField) {
      hiddenField.value = selectedDate;
    }
  }, [selectedDate, fieldName, onChange]);

  const handleToggleDropdown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
    setIsOpen(false);
  };

  const handleTodayClick = (e) => {
    e.preventDefault();
    setSelectedDate(getTodayString());
    setIsOpen(false);
  };

  const handleSomedayClick = (e) => {
    e.preventDefault();
    setSelectedDate('');
    setIsOpen(false);
  };

  // Styling based on variant
  const isInline = variant === 'inline';
  
  const buttonStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: isInline ? '100%' : '200px',
    padding: isInline ? '6px 8px' : '12px 16px',
    border: `1px solid ${isOpen ? '#007aff' : '#d1d1d6'}`,
    borderRadius: isInline ? '4px' : '8px',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    fontSize: isInline ? '12px' : '16px',
    transition: 'border-color 0.2s ease'
  };

  const dropdownStyle = {
    display: isOpen ? 'block' : 'none',
    position: 'absolute',
    zIndex: 1000,
    background: 'white',
    border: '1px solid #d1d1d6',
    borderRadius: isInline ? '6px' : '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    padding: isInline ? '12px' : '16px',
    marginTop: isInline ? '2px' : '4px',
    width: isInline ? '160px' : '200px'
  };

  const dateFieldStyle = {
    width: '100%',
    marginBottom: isInline ? '8px' : '12px',
    padding: isInline ? '4px 6px' : '8px 12px',
    fontSize: isInline ? '11px' : '14px',
    border: '1px solid #d1d1d6',
    borderRadius: '4px'
  };

  const buttonGroupStyle = {
    display: 'flex',
    gap: isInline ? '6px' : '8px'
  };

  const quickButtonStyle = {
    flex: 1,
    padding: isInline ? '4px' : '8px',
    border: 'none',
    background: '#f5f5f7',
    borderRadius: isInline ? '4px' : '6px',
    cursor: 'pointer',
    color: '#1d1d1f',
    fontSize: isInline ? '10px' : '12px',
    transition: 'background-color 0.2s ease'
  };

  return (
    <div 
      ref={containerRef}
      className="when-date-picker-container" 
      data-field-name={fieldName} 
      data-current-value={selectedDate}
      style={{ position: 'relative', ...containerStyle }}
    >
      {labelText && (
        isInline ? (
          <small style={{ 
            color: '#86868b', 
            fontSize: '11px', 
            display: 'block', 
            marginBottom: '4px' 
          }}>
            {labelText}
          </small>
        ) : (
          <label className="form-label">{labelText}</label>
        )
      )}
      
      {/* When Button */}
      <button 
        type="button" 
        className="when-button" 
        style={buttonStyle}
        onClick={handleToggleDropdown}
        onMouseEnter={(e) => {
          if (!isOpen) e.target.style.borderColor = '#007aff';
        }}
        onMouseLeave={(e) => {
          if (!isOpen) e.target.style.borderColor = '#d1d1d6';
        }}
      >
        <span className="when-button-text">{formatButtonText(selectedDate)}</span>
        <span style={{ 
          color: '#86868b', 
          fontSize: isInline ? '10px' : '14px' 
        }}>
          ▼
        </span>
      </button>
      
      {/* Date Picker Dropdown */}
      <div 
        ref={dropdownRef}
        className="when-dropdown" 
        style={dropdownStyle}
      >
        <input
          type="date"
          className="form-input when-date-field"
          style={dateFieldStyle}
          value={selectedDate}
          onChange={handleDateChange}
        />
        <div style={buttonGroupStyle}>
          <button 
            type="button" 
            className="today-button" 
            style={quickButtonStyle}
            onClick={handleTodayClick}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#e5e5e7'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#f5f5f7'}
          >
            Today
          </button>
          <button 
            type="button" 
            className="someday-button" 
            style={quickButtonStyle}
            onClick={handleSomedayClick}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#e5e5e7'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#f5f5f7'}
          >
            Someday
          </button>
        </div>
      </div>
      
      {helpText && !isInline && (
        <small style={{ 
          color: '#86868b', 
          fontSize: '12px', 
          marginTop: '4px', 
          display: 'block' 
        }}>
          {helpText}
        </small>
      )}
    </div>
  );
};

export default WhenDatePicker; 