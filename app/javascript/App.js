import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TaskListPage from './components/TaskListPage';
import AreaPage from './components/AreaPage';
import RecurringTasksPage from './components/RecurringTasksPage';
import LogbookPage from './components/LogbookPage';
import { ApiService } from './services/ApiService';
import { NotificationProvider } from './contexts/NotificationContext';
import { AppStateProvider } from './contexts/AppStateContext';

const App = ({ user, csrfToken }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Initialize API service with CSRF token
    ApiService.setCsrfToken(csrfToken);
    setIsLoading(false);
  }, [csrfToken]);

  if (isLoading) {
    return (
      <div className="app-container">
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '100vh',
          fontSize: '16px',
          color: '#86868b'
        }}>
          Loading...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-container">
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '100vh',
          fontSize: '16px',
          color: '#ff3b30'
        }}>
          Error: {error}
        </div>
      </div>
    );
  }

  return (
    <NotificationProvider>
      <AppStateProvider user={user}>
        <Router>
          <div className="app-container">
            <Sidebar />
            <main className="main-content">
              <Routes>
                {/* Smart Lists */}
                <Route path="/" element={<Navigate to="/today" replace />} />
                <Route path="/today" element={<TaskListPage listType="today" />} />
                <Route path="/upcoming" element={<TaskListPage listType="upcoming" />} />
                <Route path="/anytime" element={<TaskListPage listType="anytime" />} />
                <Route path="/someday" element={<TaskListPage listType="someday" />} />
                <Route path="/completed" element={<TaskListPage listType="completed" />} />
                <Route path="/trash" element={<TaskListPage listType="trash" />} />
                
                {/* Areas */}
                <Route path="/areas/:areaId" element={<AreaPage />} />
                
                {/* Other Pages */}
                <Route path="/recurring_tasks" element={<RecurringTasksPage />} />
                <Route path="/logbook" element={<LogbookPage />} />
                
                {/* Catch all - redirect to today */}
                <Route path="*" element={<Navigate to="/today" replace />} />
              </Routes>
            </main>
          </div>
        </Router>
      </AppStateProvider>
    </NotificationProvider>
  );
};

export default App; 