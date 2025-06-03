import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppState } from '../contexts/AppStateContext';
import { ApiService } from '../services/ApiService';
import { useNotification } from '../contexts/NotificationContext';
import QuickAddForm from './QuickAddForm';
import UserInfo from './UserInfo';

const Sidebar = () => {
  const location = useLocation();
  const { areas, counts, setAreas, setCounts } = useAppState();
  const { showError } = useNotification();
  const [draggedArea, setDraggedArea] = useState(null);

  useEffect(() => {
    loadAreas();
  }, []);

  const loadAreas = async () => {
    try {
      const response = await ApiService.getAreas();
      if (response.success) {
        setAreas(response.data.areas);
        setCounts(response.data.counts);
      }
    } catch (error) {
      showError('Failed to load areas');
    }
  };

  const handleAreaDragStart = (e, area) => {
    setDraggedArea(area);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleAreaDragOver = (e) => {
    e.preventDefault();
  };

  const handleAreaDrop = async (e, targetArea) => {
    e.preventDefault();
    
    if (!draggedArea || draggedArea.id === targetArea.id) return;

    const draggedIndex = areas.findIndex(a => a.id === draggedArea.id);
    const targetIndex = areas.findIndex(a => a.id === targetArea.id);
    
    const newAreas = [...areas];
    newAreas.splice(draggedIndex, 1);
    newAreas.splice(targetIndex, 0, draggedArea);
    
    // Update positions
    const positions = newAreas.map((area, index) => ({
      id: area.id,
      position: index + 1
    }));

    try {
      await ApiService.updateAreaPositions(positions);
      setAreas(newAreas);
    } catch (error) {
      showError('Failed to reorder areas');
    }
    
    setDraggedArea(null);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Link to="/today" className="logo">
          <h1>MyThings</h1>
        </Link>
      </div>
      
      {/* Quick Add Task */}
      <div className="quick-add-section" style={{ padding: '16px 24px', borderBottom: '1px solid #e5e5e7' }}>
        <QuickAddForm />
      </div>
      
      <nav className="sidebar-nav" style={{ paddingBottom: '120px', overflowY: 'auto', height: 'calc(100vh - 200px)' }}>
        <div className="nav-section">
          <h3>Smart Lists</h3>
          <ul>
            <li>
              <Link to="/today" className={`nav-link ${isActive('/today') ? 'active' : ''}`}>
                <span className="nav-icon">📅</span>
                <span className="nav-text">Today</span>
                {counts.today > 0 ? (
                  <span className="nav-count">{counts.today}</span>
                ) : (
                  <span className="nav-dash">—</span>
                )}
              </Link>
            </li>
            <li>
              <Link to="/upcoming" className={`nav-link ${isActive('/upcoming') ? 'active' : ''}`}>
                <span className="nav-icon">📆</span>
                <span className="nav-text">Upcoming</span>
                {counts.upcoming > 0 ? (
                  <span className="nav-count">{counts.upcoming}</span>
                ) : (
                  <span className="nav-dash">—</span>
                )}
              </Link>
            </li>
            <li>
              <Link to="/anytime" className={`nav-link ${isActive('/anytime') ? 'active' : ''}`}>
                <span className="nav-icon">📝</span>
                <span className="nav-text">Anytime</span>
                {counts.anytime > 0 ? (
                  <span className="nav-count">{counts.anytime}</span>
                ) : (
                  <span className="nav-dash">—</span>
                )}
              </Link>
            </li>
            <li>
              <Link to="/someday" className={`nav-link ${isActive('/someday') ? 'active' : ''}`}>
                <span className="nav-icon">🌙</span>
                <span className="nav-text">Someday</span>
                {counts.someday > 0 ? (
                  <span className="nav-count">{counts.someday}</span>
                ) : (
                  <span className="nav-dash">—</span>
                )}
              </Link>
            </li>
          </ul>
        </div>
        
        <div className="nav-section">
          <ul>
            <li>
              <Link to="/logbook" className={`nav-link ${isActive('/logbook') ? 'active' : ''}`}>
                <span className="nav-icon">📖</span>
                <span className="nav-text">Logbook</span>
                {counts.completed > 0 ? (
                  <span className="nav-count">{counts.completed}</span>
                ) : (
                  <span className="nav-dash">—</span>
                )}
              </Link>
            </li>
            <li>
              <Link to="/trash" className={`nav-link ${isActive('/trash') ? 'active' : ''}`}>
                <span className="nav-icon">🗑️</span>
                <span className="nav-text">Trash</span>
                {counts.trash > 0 ? (
                  <span className="nav-count">{counts.trash}</span>
                ) : (
                  <span className="nav-dash">—</span>
                )}
              </Link>
            </li>
            <li>
              <Link to="/recurring_tasks" className={`nav-link ${isActive('/recurring_tasks') ? 'active' : ''}`}>
                <span className="nav-icon">🔄</span>
                <span className="nav-text">Repeating</span>
                {counts.recurring_tasks > 0 ? (
                  <span className="nav-count">{counts.recurring_tasks}</span>
                ) : (
                  <span className="nav-dash">—</span>
                )}
              </Link>
            </li>
          </ul>
        </div>
        
        {areas.length > 0 ? (
          <div className="nav-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', padding: '0 24px' }}>
              <h3 style={{ margin: 0 }}>Areas</h3>
              <Link 
                to="/areas/new" 
                style={{ 
                  color: '#007aff', 
                  textDecoration: 'none', 
                  fontSize: '14px', 
                  fontWeight: '500', 
                  padding: '4px 8px', 
                  borderRadius: '4px', 
                  transition: 'background-color 0.2s ease' 
                }}
              >
                + New Area
              </Link>
            </div>
            <ul>
              {areas.map((area) => (
                <li 
                  key={area.id}
                  className="area-item"
                  draggable
                  onDragStart={(e) => handleAreaDragStart(e, area)}
                  onDragOver={handleAreaDragOver}
                  onDrop={(e) => handleAreaDrop(e, area)}
                >
                  <Link 
                    to={`/areas/${area.id}`} 
                    className={`nav-link ${isActive(`/areas/${area.id}`) ? 'active' : ''}`}
                    style={{ paddingLeft: '32px' }}
                  >
                    <span className="nav-icon" style={{ color: area.color }}>●</span>
                    <span className="nav-text">{area.name}</span>
                    {area.active_tasks_count > 0 ? (
                      <span className="nav-count">{area.active_tasks_count}</span>
                    ) : (
                      <span className="nav-dash">—</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="nav-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', padding: '0 24px' }}>
              <h3 style={{ margin: 0 }}>Areas</h3>
              <Link 
                to="/areas/new" 
                style={{ 
                  color: '#007aff', 
                  textDecoration: 'none', 
                  fontSize: '14px', 
                  fontWeight: '500', 
                  padding: '4px 8px', 
                  borderRadius: '4px', 
                  transition: 'background-color 0.2s ease' 
                }}
              >
                + New Area
              </Link>
            </div>
            <p style={{ color: '#86868b', fontSize: '14px', margin: 0, padding: '8px 24px' }}>
              No areas yet. Create your first area to organize your tasks.
            </p>
          </div>
        )}
      </nav>
      
      {/* User Info at bottom of sidebar */}
      <div className="sidebar-footer" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '16px 24px', borderTop: '1px solid #e5e5e7', backgroundColor: '#ffffff', zIndex: 10 }}>
        <UserInfo />
        <form action="/users/sign_out" method="post" style={{ marginTop: '12px' }}>
          <input type="hidden" name="_method" value="delete" />
          <input type="hidden" name="authenticity_token" value={document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')} />
          <button 
            type="submit"
            style={{ 
              display: 'block', 
              width: '100%', 
              textAlign: 'center', 
              padding: '8px 16px', 
              backgroundColor: '#f5f5f7', 
              color: '#1d1d1f', 
              textDecoration: 'none', 
              borderRadius: '6px', 
              fontSize: '13px', 
              fontWeight: '500', 
              transition: 'background-color 0.2s ease', 
              border: 'none', 
              cursor: 'pointer' 
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#007aff';
              e.target.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#f5f5f7';
              e.target.style.color = '#1d1d1f';
            }}
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
};

export default Sidebar; 