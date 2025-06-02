import React, { useState } from 'react';

const QuickAddForm = () => {
  const [title, setTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', type: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    
    setIsSubmitting(true);
    setFeedback({ message: '', type: '' });
    
    try {
      // Get CSRF token
      const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
      
      // Create form data
      const formData = new FormData();
      formData.append('task[title]', trimmedTitle);
      
      // Submit via fetch
      const response = await fetch('/tasks', {
        method: 'POST',
        headers: {
          'X-CSRF-Token': csrfToken,
          'Accept': 'application/json'
        },
        body: formData
      });
      
      if (response.ok) {
        // Success - clear input and show feedback
        setTitle('');
        setFeedback({ message: 'Task added!', type: 'success' });
        
        // Check if we're already on the Anytime view
        const currentPath = window.location.pathname;
        const isAnytimeView = currentPath === '/anytime';
        
        // Redirect after a brief delay
        setTimeout(() => {
          if (isAnytimeView) {
            window.location.href = '/anytime?focus_quick_add=true';
          } else {
            window.location.href = '/anytime?focus_quick_add=true';
          }
        }, 500);
      } else {
        throw new Error('Network response was not ok');
      }
    } catch (error) {
      console.error('Error adding task:', error);
      setFeedback({ message: 'Error adding task. Try again...', type: 'error' });
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setFeedback({ message: '', type: '' });
      }, 3000);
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
    const baseStyle = {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #d1d1d6',
      borderRadius: '6px',
      fontSize: '14px',
      transition: 'all 0.2s ease',
      outline: 'none'
    };

    if (feedback.type === 'success') {
      return { ...baseStyle, borderColor: '#34c759', backgroundColor: '#ffffff' };
    } else if (feedback.type === 'error') {
      return { ...baseStyle, borderColor: '#ff3b30', backgroundColor: '#ffffff' };
    } else {
      return { ...baseStyle, backgroundColor: '#f9f9fb' };
    }
  };

  const getPlaceholder = () => {
    if (feedback.message) {
      return feedback.message;
    }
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
          if (!feedback.type) {
            e.target.style.backgroundColor = '#f9f9fb';
            e.target.style.borderColor = '#d1d1d6';
          }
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