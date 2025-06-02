import React from 'react';

const EmptyState = ({ listName, currentArea }) => {
  const getEmptyStateContent = () => {
    switch (listName) {
      case 'Today':
        return {
          icon: '☀️',
          title: 'No tasks for today',
          subtitle: 'Enjoy your day! Check upcoming tasks or add something new.',
          showAddButton: true
        };
      case 'Upcoming':
        return {
          icon: '📅',
          title: 'No upcoming tasks',
          subtitle: 'Schedule some tasks for the future to stay organized.',
          showAddButton: true
        };
      case 'Anytime':
        return {
          icon: '📝',
          title: 'No anytime tasks',
          subtitle: 'Add tasks that don\'t have a specific deadline.',
          showAddButton: true
        };
      case 'Someday':
        return {
          icon: '🌙',
          title: 'No someday tasks',
          subtitle: 'Add tasks for the distant future or dreams to pursue.',
          showAddButton: true
        };
      case 'Completed':
        return {
          icon: '✅',
          title: 'No completed tasks',
          subtitle: 'Complete some tasks to see them here.',
          showAddButton: false
        };
      case 'Trash':
        return {
          icon: '🗑️',
          title: 'Trash is empty',
          subtitle: 'Deleted tasks will appear here.',
          showAddButton: false
        };
      default:
        // Area-specific empty state
        return {
          icon: '📝',
          title: 'No tasks in this area yet',
          subtitle: 'Create your first task to get started organizing this area.',
          showAddButton: true
        };
    }
  };

  const content = getEmptyStateContent();
  const addTaskUrl = currentArea ? `/areas/${currentArea.id}/tasks/new` : '/tasks/new';

  return (
    <div className="empty-state" style={{
      textAlign: 'center',
      padding: '60px 20px',
      color: '#86868b'
    }}>
      <div 
        className="empty-state-icon" 
        style={{
          fontSize: '48px',
          marginBottom: '16px'
        }}
      >
        {content.icon}
      </div>
      
      <h2 
        className="empty-state-title"
        style={{
          fontSize: '24px',
          fontWeight: '600',
          color: '#1d1d1f',
          margin: '0 0 8px 0'
        }}
      >
        {content.title}
      </h2>
      
      <p 
        className="empty-state-subtitle"
        style={{
          fontSize: '16px',
          color: '#86868b',
          margin: '0 0 24px 0',
          maxWidth: '400px',
          marginLeft: 'auto',
          marginRight: 'auto'
        }}
      >
        {content.subtitle}
      </p>
      
      {content.showAddButton && (
        <a
          href={addTaskUrl}
          className="btn btn-primary"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 24px',
            backgroundColor: '#007aff',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '6px',
            fontSize: '16px',
            fontWeight: '500',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <span>+</span>
          Add Your First Task
        </a>
      )}
    </div>
  );
};

export default EmptyState; 