import React, { useState } from 'react';
import { useAppState } from '../contexts/AppStateContext';
import { useNotification } from '../contexts/NotificationContext';

const UserInfo = () => {
  const { user } = useAppState();
  const { showSuccess, showError } = useNotification();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    timezone: user?.timezone || 'UTC'
  });
  const [isLoading, setIsLoading] = useState(false);

  // Use timezones from Rails, fallback to basic list if not provided
  const availableTimezones = window.timezones || [
    'UTC',
    'America/New_York',
    'America/Chicago', 
    'America/Denver',
    'America/Los_Angeles',
    'America/Anchorage',
    'Pacific/Honolulu',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Australia/Sydney'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
      
      const response = await fetch('/users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({
          user: {
            name: formData.name,
            timezone: formData.timezone
          }
        })
      });

      if (response.ok) {
        setShowModal(false);
        showSuccess('Settings updated successfully!');
        // Reload page to update UI
        setTimeout(() => window.location.reload(), 1000);
      } else {
        const errorData = await response.json();
        showError(errorData.errors?.join(', ') || 'Failed to update settings');
      }
    } catch (error) {
      console.error('Error updating settings:', error);
      showError('Error updating settings. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <>
      {/* User Info Display */}
      <div 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '12px', 
          marginBottom: '12px',
          cursor: 'pointer',
          padding: '8px',
          borderRadius: '8px',
          transition: 'background-color 0.2s ease'
        }}
        onClick={() => setShowModal(true)}
        onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(0, 122, 255, 0.1)'}
        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
      >
        <div style={{
          width: '32px',
          height: '32px',
          backgroundColor: '#007aff',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: '600',
          fontSize: '14px'
        }}>
          {user.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: '14px',
            fontWeight: '500',
            color: '#1d1d1f',
            lineHeight: '1.2'
          }}>
            {user.name || user.email}
          </div>
          <div style={{
            fontSize: '12px',
            color: '#86868b',
            lineHeight: '1.2'
          }}>
            Click to edit settings
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      {showModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '32px',
            maxWidth: '500px',
            width: '90%',
            maxHeight: '80vh',
            overflowY: 'auto',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
            position: 'relative',
            zIndex: 10001
          }}>
            {/* Modal Header */}
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{
                margin: '0 0 8px 0',
                fontSize: '24px',
                fontWeight: '600',
                color: '#1d1d1f'
              }}>
                Account Settings
              </h2>
              <p style={{
                margin: 0,
                fontSize: '16px',
                color: '#86868b'
              }}>
                Update your name and timezone preferences
              </p>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  color: '#86868b',
                  cursor: 'pointer',
                  padding: '8px'
                }}
              >
                ×
              </button>
            </div>

            {/* Settings Form */}
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'block',
                  fontWeight: '500',
                  color: '#1d1d1f',
                  marginBottom: '8px',
                  fontSize: '14px'
                }}>
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d1d6',
                    borderRadius: '8px',
                    fontSize: '16px',
                    transition: 'border-color 0.2s ease',
                    boxSizing: 'border-box'
                  }}
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div style={{ marginBottom: '32px' }}>
                <label style={{
                  display: 'block',
                  fontWeight: '500',
                  color: '#1d1d1f',
                  marginBottom: '8px',
                  fontSize: '14px'
                }}>
                  Timezone
                </label>
                <select
                  value={formData.timezone}
                  onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d1d6',
                    borderRadius: '8px',
                    fontSize: '16px',
                    transition: 'border-color 0.2s ease',
                    boxSizing: 'border-box',
                    backgroundColor: 'white'
                  }}
                >
                  {availableTimezones.map(tz => (
                    <option key={tz} value={tz}>{tz}</option>
                  ))}
                </select>
                <small style={{
                  color: '#86868b',
                  fontSize: '12px',
                  marginTop: '4px',
                  display: 'block'
                }}>
                  This affects when recurring tasks are created for you.
                </small>
              </div>

              {/* Form Actions */}
              <div style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'flex-end'
              }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#f5f5f7',
                    color: '#1d1d1f',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease'
                  }}
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '12px 24px',
                    backgroundColor: isLoading ? '#86868b' : '#007aff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '500',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    transition: 'background-color 0.2s ease'
                  }}
                  disabled={isLoading}
                >
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default UserInfo; 