import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

document.addEventListener('DOMContentLoaded', function() {
  const container = document.getElementById('react-app-root');
  
  if (container) {
    // Get user data and CSRF token from data attributes
    const userData = JSON.parse(container.dataset.user || '{}');
    const csrfToken = container.dataset.csrfToken;
    
    // Create root and render app
    const root = createRoot(container);
    root.render(
      <App 
        user={userData} 
        csrfToken={csrfToken} 
      />
    );
  }
}); 