import React, { useState } from 'react';
import { useAppState } from '../contexts/AppStateContext';
import { useNotification } from '../contexts/NotificationContext';
import { ApiService } from '../services/ApiService';

const QuickAddForm = () => {
  const [title, setTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setCounts } = useAppState();
  const { showSuccess, showError } = useNotification();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    
    setIsSubmitting(true);
    
    try {
      const response = await ApiService.createTask({ title: trimmedTitle });
      
      if (response.success) {
        setTitle('');
        showSuccess('Task added!');
        
        // Update counts if provided
        if (response.data?.counts) {
          setCounts(response.data.counts);
        }
      }
    } catch (error) {
      console.error('Error adding task:', error);
      showError('Error adding task. Try again...');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && title.trim()) {
      handleSubmit(e);
    }
  };

  const getInputStyle = () => {
    return {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #d1d1d6',
      borderRadius: '6px',
      fontSize: '14px',
      transition: 'all 0.2s ease',
      outline: 'none',
      backgroundColor: '#f9f9fb'
    };
  };

  const getPlaceholder = () => {
    return isSubmitting ? 'Adding task...' : 'Quick add task...';
  };

  return (
    <form onSubmit={handleSubmit} className="quick-add-form">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyPress={handleKeyPress}
        onFocus={(e) => {
          e.target.style.backgroundColor = '#ffffff';
          e.target.style.borderColor = '#007aff';
        }}
        onBlur={(e) => {
          e.target.style.backgroundColor = '#f9f9fb';
          e.target.style.borderColor = '#d1d1d6';
        }}
        placeholder={getPlaceholder()}
        style={getInputStyle()}
        disabled={isSubmitting}
        className="quick-add-input"
      />
      <button 
        type="submit" 
        style={{ display: 'none' }} 
        className="quick-add-btn"
      >
        Add
      </button>
    </form>
  );
};

export default QuickAddForm; 