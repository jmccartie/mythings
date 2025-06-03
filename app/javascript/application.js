// React SPA application
import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

// When Date Picker Component
const WhenDatePicker = ({ value, onChange, style = {} }) => {
  const [selectedDate, setSelectedDate] = useState(value || '');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Helper functions
  const getTodayString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getTomorrowString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getThisWeekendString = () => {
    const today = new Date();
    const saturday = new Date(today);
    saturday.setDate(today.getDate() + (6 - today.getDay()));
    return saturday.toISOString().split('T')[0];
  };

  const getNextWeekString = () => {
    const today = new Date();
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + (8 - today.getDay()));
    return nextMonday.toISOString().split('T')[0];
  };

  const formatButtonText = (dateValue) => {
    if (!dateValue) return 'Someday';
    
    const today = getTodayString();
    const tomorrow = getTomorrowString();
    const thisWeekend = getThisWeekendString();
    const nextWeek = getNextWeekString();
    
    if (dateValue === today) {
      return 'Today';
    } else if (dateValue === tomorrow) {
      return 'Tomorrow';
    } else if (dateValue === thisWeekend) {
      return 'This Weekend';
    } else if (dateValue === nextWeek) {
      return 'Next Week';
    } else {
      // Format as "Jan 15" or similar
      const date = new Date(dateValue + 'T00:00:00');
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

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

  // Update parent when date changes
  useEffect(() => {
    if (onChange) {
      onChange(selectedDate);
    }
  }, [selectedDate, onChange]);

  // Update local state when value prop changes
  useEffect(() => {
    setSelectedDate(value || '');
  }, [value]);

  const handleToggleDropdown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
    setIsOpen(false);
  };

  const handleQuickDate = (dateValue) => {
    setSelectedDate(dateValue);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', ...style }}>
      {/* When Button */}
      <button
        type="button"
        onClick={handleToggleDropdown}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          padding: '12px 16px',
          border: `1px solid ${isOpen ? '#007aff' : '#d1d1d6'}`,
          borderRadius: '6px',
          backgroundColor: '#ffffff',
          cursor: 'pointer',
          fontSize: '16px',
          transition: 'border-color 0.2s ease'
        }}
        onMouseEnter={(e) => {
          if (!isOpen) e.target.style.borderColor = '#007aff';
        }}
        onMouseLeave={(e) => {
          if (!isOpen) e.target.style.borderColor = '#d1d1d6';
        }}
      >
        <span>{formatButtonText(selectedDate)}</span>
        <span style={{ color: '#86868b', fontSize: '14px' }}>▼</span>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            zIndex: 1000,
            background: 'white',
            border: '1px solid #d1d1d6',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            padding: '16px',
            marginTop: '4px',
            width: '100%',
            minWidth: '200px'
          }}
        >
          {/* Date input */}
          <input
            type="date"
            value={selectedDate}
            onChange={handleDateChange}
            style={{
              width: '100%',
              marginBottom: '12px',
              padding: '8px 12px',
              fontSize: '14px',
              border: '1px solid #d1d1d6',
              borderRadius: '4px'
            }}
          />

          {/* Quick buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {[
              { label: 'Today', value: getTodayString() },
              { label: 'Tomorrow', value: getTomorrowString() },
              { label: 'This Weekend', value: getThisWeekendString() },
              { label: 'Next Week', value: getNextWeekString() },
              { label: 'Someday', value: '' }
            ].map(({ label, value }) => (
              <button
                key={label}
                type="button"
                onClick={() => handleQuickDate(value)}
                style={{
                  padding: '8px 12px',
                  border: 'none',
                  background: '#f5f5f7',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  color: '#1d1d1f',
                  fontSize: '14px',
                  textAlign: 'left',
                  transition: 'background-color 0.2s ease'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#e5e5e7'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#f5f5f7'}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// API Service for backend communication
const ApiService = {
  async get(url) {
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
      }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },

  async post(url, data) {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },

  async patch(url, data) {
    const response = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },

  async delete(url) {
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
      }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }
};

// Task List Component that loads real data
const TaskListPage = ({ listType, user, csrfToken, onNavigate, onCountsUpdate }) => {
  const [taskGroups, setTaskGroups] = useState({});
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [listName, setListName] = useState('');
  const [notification, setNotification] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [dragOverTaskId, setDragOverTaskId] = useState(null);

  useEffect(() => {
    loadTasks();
    loadAreas();
  }, [listType]);

  // Auto-dismiss notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
  };

  const loadAreas = async () => {
    try {
      const response = await ApiService.get('/api/areas');
      if (response.success) {
        setAreas(response.data.areas || []);
      }
    } catch (err) {
      console.error('Failed to load areas:', err);
    }
  };

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ApiService.get(`/api/tasks/${listType}`);
      
      if (response.success) {
        const taskGroups = response.data.task_groups || {};
        setTaskGroups(taskGroups);
        setListName(response.data.list_name || listType);
        
        // Update sidebar counts
        if (response.data.counts && onCountsUpdate) {
          onCountsUpdate(response.data.counts);
        }
      } else {
        throw new Error(response.message || 'Failed to load tasks');
      }
    } catch (err) {
      setError(err.message);
      console.error('Failed to load tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (title) => {
    try {
      const response = await ApiService.post('/api/tasks', {
        task: { title, list_type: listType }
      });
      
      if (response.success) {
        showNotification('Task created successfully!');
        await loadTasks();
      } else {
        throw new Error(response.message || 'Failed to add task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to add task:', err);
    }
  };

  const completeTask = async (taskId) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/complete`);
      if (response.success) {
        showNotification('Task completed!');
        await loadTasks();
      } else {
        throw new Error(response.message || 'Failed to complete task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to complete task:', err);
    }
  };

  const incompleteTask = async (taskId) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/incomplete`);
      if (response.success) {
        showNotification('Task marked as incomplete!');
        await loadTasks();
      } else {
        throw new Error(response.message || 'Failed to mark task as incomplete');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to mark task as incomplete:', err);
    }
  };

  const deleteTask = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
      const response = await ApiService.delete(`/api/tasks/${taskId}`);
      if (response.success) {
        showNotification('Task deleted!');
        await loadTasks();
      } else {
        throw new Error(response.message || 'Failed to delete task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to delete task:', err);
    }
  };

  const moveToTrash = async (taskId) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/move_to_trash`);
      if (response.success) {
        showNotification('Task moved to trash!');
        await loadTasks();
      } else {
        throw new Error(response.message || 'Failed to move task to trash');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to move task to trash:', err);
    }
  };

  const restoreTask = async (taskId) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/restore`);
      if (response.success) {
        showNotification('Task restored successfully!');
        await loadTasks();
        if (response.data?.counts) {
          onCountsUpdate(response.data.counts);
        }
      } else {
        throw new Error(response.message || 'Failed to restore task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to restore task:', err);
    }
  };

  const emptyTrash = async () => {
    if (!confirm('Are you sure you want to permanently delete ALL tasks in the trash? This action cannot be undone!')) return;
    
    try {
      const response = await ApiService.delete('/api/tasks/empty_trash');
      if (response.success) {
        showNotification('Trash emptied successfully!');
        await loadTasks();
        if (response.data?.counts) {
          onCountsUpdate(response.data.counts);
        }
      } else {
        throw new Error(response.message || 'Failed to empty trash');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to empty trash:', err);
    }
  };

  const updateTask = async (taskId, taskData) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}`, { task: taskData });
      if (response.success) {
        showNotification('Task updated successfully!');
        setEditingTaskId(null);
        setEditFormData({});
        await loadTasks();
        if (response.data?.counts) {
          onCountsUpdate(response.data.counts);
        }
      } else {
        throw new Error(response.message || 'Failed to update task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to update task:', err);
    }
  };

  const startEditingTask = (task) => {
    setEditingTaskId(task.id);
    setEditFormData({
      title: task.title || '',
      notes: task.notes || '',
      when_date: task.when_date || '',
      due_date: task.due_date || '',
      area_id: task.area_id || ''
    });
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
    setEditFormData({});
  };

  const handleEditFormChange = (field, value) => {
    setEditFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleEditFormSubmit = (e) => {
    e.preventDefault();
    if (!editFormData.title?.trim()) return;
    updateTask(editingTaskId, editFormData);
  };

  // Drag and drop functionality
  const handleTaskReorder = async (draggedTaskId, targetTaskId, tasks) => {
    try {
      const draggedIndex = tasks.findIndex(t => t.id === draggedTaskId);
      const targetIndex = tasks.findIndex(t => t.id === targetTaskId);
      
      if (draggedIndex === -1 || targetIndex === -1) return;
      
      const reorderedTasks = [...tasks];
      const [draggedTask] = reorderedTasks.splice(draggedIndex, 1);
      reorderedTasks.splice(targetIndex, 0, draggedTask);
      
      const taskPositions = reorderedTasks.map((task, index) => ({
        id: task.id,
        position: index + 1
      }));
      
      // Optimistically update UI
      const newTaskGroups = { ...taskGroups };
      Object.keys(newTaskGroups).forEach(areaName => {
        if (newTaskGroups[areaName].some(t => t.id === draggedTaskId)) {
          newTaskGroups[areaName] = reorderedTasks;
        }
      });
      setTaskGroups(newTaskGroups);
      
      const response = await ApiService.patch('/api/tasks/update_positions', {
        task_positions: taskPositions
      });
      
      if (!response.success) {
        await loadTasks();
        throw new Error(response.message || 'Failed to update positions');
      }
      
      showNotification('Tasks reordered successfully!');
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to reorder tasks:', err);
      await loadTasks();
    }
  };

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('text/plain', task.id.toString());
    e.dataTransfer.effectAllowed = 'move';
    e.currentTarget.style.opacity = '0.5';
    e.currentTarget.style.transform = 'rotate(2deg)';
  };

  const handleDragEnd = (e) => {
    e.currentTarget.style.opacity = '1';
    e.currentTarget.style.transform = 'none';
    setDragOverTaskId(null);
  };

  const handleDragOver = (e, taskId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverTaskId(taskId);
  };

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverTaskId(null);
    }
  };

  const handleDrop = (e, targetTask, tasks) => {
    e.preventDefault();
    const draggedTaskId = parseInt(e.dataTransfer.getData('text/plain'));
    
    if (draggedTaskId !== targetTask.id) {
      handleTaskReorder(draggedTaskId, targetTask.id, tasks);
    }
    
    setDragOverTaskId(null);
  };

  const totalTasks = Object.values(taskGroups).reduce((total, tasks) => total + tasks.length, 0);

  if (loading) {
    return (
      <div>
        <div className="content-header">
          <h1 className="content-title">{listName || listType.charAt(0).toUpperCase() + listType.slice(1)} Tasks</h1>
          <p className="content-subtitle">Loading tasks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div className="content-header">
          <h1 className="content-title">{listName || listType.charAt(0).toUpperCase() + listType.slice(1)} Tasks</h1>
        </div>
        <div className="alert">
          <p>Error: {error}</p>
          <button onClick={loadTasks} className="btn btn-primary" style={{ marginTop: '10px' }}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="content-header">
        <h1 className="content-title">{listName} Tasks</h1>
        <p className="content-subtitle">
          {listType === 'today' && 'Tasks scheduled for today'}
          {listType === 'upcoming' && 'Tasks coming up soon'}
          {listType === 'anytime' && 'Tasks you can do anytime'}
          {listType === 'someday' && 'Tasks for someday/maybe'}
          {listType === 'completed' && 'Your completed tasks'}
          {listType === 'trash' && 'Deleted tasks'}
        </p>
      </div>
      
      {/* Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}
      
      {/* Quick Add Form */}
      {!['completed', 'trash'].includes(listType) && (
        <div style={{ padding: '0 40px 20px' }}>
          <form onSubmit={(e) => {
            e.preventDefault();
            const input = e.target.querySelector('input');
            if (input.value.trim()) {
              addTask(input.value.trim());
              input.value = '';
            }
          }}>
            <div className="form-group">
              <input 
                type="text" 
                placeholder="Add a new task..."
                className="form-input"
                style={{ marginBottom: '0' }}
              />
            </div>
          </form>
        </div>
      )}

      {/* Task Groups */}
      <div className="task-list">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 40px 16px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#1d1d1f' }}>
            Tasks ({totalTasks})
          </h3>
          {listType === 'trash' && totalTasks > 0 && (
            <button
              onClick={emptyTrash}
              className="btn btn-danger"
            >
              🗑️ Empty Trash ({totalTasks})
            </button>
          )}
        </div>
        {totalTasks === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              {listType === 'today' && '☀️'}
              {listType === 'upcoming' && '📅'}
              {listType === 'anytime' && '⭐'}
              {listType === 'someday' && '💭'}
              {listType === 'completed' && '✅'}
              {listType === 'trash' && '🗑️'}
            </div>
            <h3 className="empty-state-title">No tasks found</h3>
            <p className="empty-state-subtitle">
              {listType === 'today' && 'No tasks scheduled for today'}
              {listType === 'upcoming' && 'No upcoming tasks'}
              {listType === 'anytime' && 'No tasks to do anytime'}
              {listType === 'someday' && 'No someday tasks'}
              {listType === 'completed' && 'No completed tasks yet'}
              {listType === 'trash' && 'Trash is empty'}
            </p>
          </div>
        ) : (
          Object.entries(taskGroups).map(([areaName, tasks]) => (
            <div key={areaName}>
              <div className="area-group-header" style={{ padding: '12px 40px' }}>
                <h3 className={areaName === 'No Area' ? 'no-area' : ''}>
                  {areaName} ({tasks.length})
                </h3>
              </div>
              {tasks.map(task => (
                <div 
                  key={task.id}
                  className={`task-item ${task.completed ? 'completed' : ''} ${dragOverTaskId === task.id ? 'area-drop-target drag-over' : ''}`}
                  draggable={true}
                  onDragStart={(e) => handleDragStart(e, task)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => handleDragOver(e, task.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, task, tasks)}
                >
                  <div className="task-checkbox" 
                       onClick={() => task.completed ? incompleteTask(task.id) : completeTask(task.id)}>
                  </div>
                  
                  <div className="task-content">
                    <div className="task-title">{task.title}</div>
                    {task.notes && (
                      <div className="task-meta" style={{ marginTop: '4px', fontSize: '14px' }}>
                        {task.notes}
                      </div>
                    )}
                    {(task.when_date || task.due_date) && (
                      <div className="task-meta">
                        {task.when_date && (
                          <span className="task-date">When: {task.when_date}</span>
                        )}
                        {task.due_date && (
                          <span className="task-date">Due: {task.due_date}</span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                    {/* Edit button */}
                    {listType !== 'trash' && (
                      <button
                        onClick={() => editingTaskId === task.id ? cancelEditing() : startEditingTask(task)}
                        className={`btn ${editingTaskId === task.id ? 'btn-secondary' : 'btn-primary'}`}
                        style={{ fontSize: '12px', padding: '4px 8px' }}
                      >
                        {editingTaskId === task.id ? '✕' : '✏️'}
                      </button>
                    )}
                    {/* Trash/Restore button */}
                    {listType === 'trash' ? (
                      <button
                        onClick={() => restoreTask(task.id)}
                        className="btn btn-primary"
                        style={{ fontSize: '12px', padding: '4px 8px' }}
                      >
                        ↶ Restore
                      </button>
                    ) : (
                      <button
                        onClick={() => moveToTrash(task.id)}
                        className="btn btn-danger"
                        style={{ fontSize: '12px', padding: '4px 8px' }}
                      >
                        🗑
                      </button>
                    )}
                    {/* Delete button (only in trash) */}
                    {listType === 'trash' && (
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="btn btn-danger"
                        style={{ fontSize: '12px', padding: '4px 8px' }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  
                  {/* Inline edit form */}
                  {editingTaskId === task.id && (
                    <div style={{ 
                      position: 'absolute',
                      top: '100%',
                      left: '0',
                      right: '0',
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e5e7',
                      borderTop: 'none',
                      padding: '20px',
                      zIndex: 10
                    }}>
                      <form onSubmit={handleEditFormSubmit}>
                        <div className="form-group">
                          <input
                            type="text"
                            value={editFormData.title || ''}
                            onChange={(e) => handleEditFormChange('title', e.target.value)}
                            placeholder="What do you want to do?"
                            className="form-input"
                            required
                            autoFocus
                          />
                        </div>
                        <div className="form-group">
                          <textarea
                            value={editFormData.notes || ''}
                            onChange={(e) => handleEditFormChange('notes', e.target.value)}
                            placeholder="Add any additional notes..."
                            rows={3}
                            className="form-input form-textarea"
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                          <div className="form-group">
                            <label className="form-label">When</label>
                            <WhenDatePicker
                              value={editFormData.when_date || ''}
                              onChange={(value) => handleEditFormChange('when_date', value)}
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Due Date</label>
                            <input
                              type="date"
                              value={editFormData.due_date || ''}
                              onChange={(e) => handleEditFormChange('due_date', e.target.value)}
                              className="form-input"
                            />
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Area</label>
                          <select
                            value={editFormData.area_id || ''}
                            onChange={(e) => handleEditFormChange('area_id', e.target.value)}
                            className="form-input"
                          >
                            <option value="">Choose an area...</option>
                            {areas.map(area => (
                              <option key={area.id} value={area.id}>{area.name}</option>
                            ))}
                          </select>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                          <button type="submit" className="btn btn-primary">Save</button>
                          <button type="button" onClick={cancelEditing} className="btn btn-secondary">Cancel</button>
                          <button
                            type="button"
                            onClick={() => moveToTrash(task.id)}
                            className="btn btn-danger"
                            style={{ marginLeft: 'auto' }}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// User Info Component with settings modal
const UserInfo = ({ user }) => {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    timezone: user?.timezone || 'UTC'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [availableTimezones, setAvailableTimezones] = useState([]);
  const [timezonesLoading, setTimezonesLoading] = useState(false);

  // Auto-dismiss notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Load timezones when modal opens
  useEffect(() => {
    if (showModal && availableTimezones.length === 0) {
      loadTimezones();
    }
  }, [showModal]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
  };

  const loadTimezones = async () => {
    try {
      setTimezonesLoading(true);
      const response = await ApiService.get('/api/users/timezones');
      if (response.success) {
        setAvailableTimezones(response.data.timezones || []);
      } else {
        throw new Error('Failed to load timezones');
      }
    } catch (error) {
      console.error('Error loading timezones:', error);
      showNotification('Failed to load timezones', 'error');
      // Fallback to a basic list if API fails
      setAvailableTimezones(['UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles']);
    } finally {
      setTimezonesLoading(false);
    }
  };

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
        showNotification('Settings updated successfully!');
        // Reload page to update UI
        setTimeout(() => window.location.reload(), 1000);
      } else {
        const errorData = await response.json();
        showNotification(errorData.errors?.join(', ') || 'Failed to update settings', 'error');
      }
    } catch (error) {
      console.error('Error updating settings:', error);
      showNotification('Error updating settings. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <>
      {/* Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* User Info Display */}
      <div 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '12px', 
          cursor: 'pointer',
          padding: '8px',
          borderRadius: '8px',
          transition: 'background-color 0.2s ease'
        }}
        onClick={() => setShowModal(true)}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 122, 255, 0.1)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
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
          {user.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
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
              <div className="form-group">
                <label className="form-label">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="form-input"
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Timezone</label>
                {timezonesLoading ? (
                  <div style={{ padding: '12px 16px', border: '1px solid #d1d1d6', borderRadius: '6px', color: '#86868b' }}>
                    Loading timezones...
                  </div>
                ) : (
                  <select
                    value={formData.timezone}
                    onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                    className="form-input"
                  >
                    {availableTimezones.map(tz => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </select>
                )}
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
                  className="btn btn-secondary"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{
                    backgroundColor: isLoading ? '#86868b' : '#007aff',
                    cursor: isLoading ? 'not-allowed' : 'pointer'
                  }}
                  disabled={isLoading || timezonesLoading}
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

// Sidebar component with simple navigation
const Sidebar = ({ user, currentPage, onNavigate, counts }) => {
  const [areas, setAreas] = useState([]);
  const [showAreaForm, setShowAreaForm] = useState(false);
  const [newAreaName, setNewAreaName] = useState('');
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    loadAreas();
  }, []);

  // Auto-dismiss notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
  };

  const loadAreas = async () => {
    try {
      const response = await ApiService.get('/api/areas');
      if (response.success) {
        setAreas(response.data.areas || []);
      }
    } catch (err) {
      console.error('Failed to load areas:', err);
    }
  };

  const createArea = async (e) => {
    e.preventDefault();
    if (!newAreaName.trim()) return;

    try {
      const response = await ApiService.post('/api/areas', {
        area: { name: newAreaName.trim() }
      });
      
      if (response.success) {
        showNotification('Area created successfully!');
        setNewAreaName('');
        setShowAreaForm(false);
        await loadAreas();
      } else {
        throw new Error(response.message || 'Failed to create area');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to create area:', err);
    }
  };

  const deleteArea = async (areaId, areaName) => {
    if (!confirm(`Are you sure you want to delete the area "${areaName}"? Tasks in this area will be moved to "No Area".`)) return;
    
    try {
      const response = await ApiService.delete(`/api/areas/${areaId}`);
      if (response.success) {
        showNotification('Area deleted successfully!');
        await loadAreas();
      } else {
        throw new Error(response.message || 'Failed to delete area');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to delete area:', err);
    }
  };

  const navItems = [
    { key: 'today', label: 'Today', count: counts?.today || 0 },
    { key: 'upcoming', label: 'Upcoming', count: counts?.upcoming || 0 },
    { key: 'anytime', label: 'Anytime', count: counts?.anytime || 0 },
    { key: 'someday', label: 'Someday', count: counts?.someday || 0 },
    { key: 'search', label: '🔍 Search', count: null },
    { key: 'completed', label: 'Logbook', count: counts?.completed || 0 },
    { key: 'trash', label: 'Trash', count: counts?.trash || 0 }
  ];

  return (
    <div className="sidebar">
      {/* Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}
      
      <div className="sidebar-header">
        <a href="#" className="logo" onClick={(e) => { e.preventDefault(); onNavigate('today'); }}>
          <h1>MyThings</h1>
        </a>
      </div>
      
      <nav className="sidebar-nav">
        {/* Smart Lists Navigation */}
        <div className="nav-section">
          <h3>Smart Lists</h3>
          <ul>
            {navItems.map(item => (
              <li key={item.key}>
                <a 
                  href="#"
                  onClick={(e) => { e.preventDefault(); onNavigate(item.key); }}
                  className={`nav-link ${currentPage === item.key ? 'active' : ''}`}
                >
                  <span className="nav-text">{item.label}</span>
                  {item.count !== null ? (
                    <span className="nav-count">{item.count}</span>
                  ) : (
                    <span className="nav-dash">—</span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Areas Section */}
        <div className="nav-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', paddingLeft: '24px', paddingRight: '24px' }}>
            <h3 style={{ margin: 0 }}>Areas</h3>
            <button
              onClick={() => setShowAreaForm(!showAreaForm)}
              className="btn btn-secondary"
              style={{ padding: '4px 8px', fontSize: '12px' }}
            >
              {showAreaForm ? '✕' : '+ Add'}
            </button>
          </div>

          {/* Add Area Form */}
          {showAreaForm && (
            <div style={{ margin: '0 24px 16px', padding: '12px', backgroundColor: '#f9f9fb', borderRadius: '8px' }}>
              <form onSubmit={createArea}>
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <input
                    type="text"
                    placeholder="Area name..."
                    value={newAreaName}
                    onChange={(e) => setNewAreaName(e.target.value)}
                    className="form-input"
                    style={{ fontSize: '14px', padding: '8px 12px' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="submit" className="btn btn-primary" style={{ fontSize: '12px', padding: '6px 12px' }}>
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowAreaForm(false); setNewAreaName(''); }}
                    className="btn btn-secondary"
                    style={{ fontSize: '12px', padding: '6px 12px' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Areas List */}
          <ul>
            {areas.map(area => (
              <li key={area.id}>
                <div style={{ 
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 24px'
                }}>
                  <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); onNavigate(`area-${area.id}`); }}
                    className={`nav-link ${currentPage === `area-${area.id}` ? 'active' : ''}`}
                    style={{ flex: 1, padding: 0 }}
                  >
                    <span className="nav-text">{area.name}</span>
                    <span className="nav-count">{area.active_tasks_count || 0}</span>
                  </a>
                  <button
                    onClick={() => deleteArea(area.id, area.name)}
                    className="btn btn-danger"
                    style={{ fontSize: '10px', padding: '2px 6px', marginLeft: '8px' }}
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      
      {/* User Info at bottom of sidebar */}
      <div style={{ 
        marginTop: 'auto',
        padding: '16px 24px', 
        borderTop: '1px solid #e5e5e7', 
        backgroundColor: '#ffffff'
      }}>
        <UserInfo user={user} />
        <form action="/users/sign_out" method="post" style={{ marginTop: '12px' }}>
          <input type="hidden" name="_method" value="delete" />
          <input type="hidden" name="authenticity_token" value={document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')} />
          <button 
            type="submit"
            className="btn btn-secondary"
            style={{ 
              width: '100%',
              fontSize: '13px',
              padding: '8px 16px'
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
    </div>
  );
};

// Area Page Component for individual areas
const AreaPage = ({ areaId, user, csrfToken, onNavigate, onCountsUpdate }) => {
  const [taskGroups, setTaskGroups] = useState({});
  const [areaInfo, setAreaInfo] = useState(null);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [dragOverTaskId, setDragOverTaskId] = useState(null);

  useEffect(() => {
    loadAreaTasks();
    loadAreas();
  }, [areaId]);

  // Auto-dismiss notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
  };

  const loadAreas = async () => {
    try {
      const response = await ApiService.get('/api/areas');
      if (response.success) {
        setAreas(response.data.areas || []);
      }
    } catch (err) {
      console.error('Failed to load areas:', err);
    }
  };

  const loadAreaTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ApiService.get(`/api/areas/${areaId}/tasks`);
      
      if (response.success) {
        setTaskGroups(response.data.task_groups || {});
        setAreaInfo(response.data.current_area);
        
        // Update sidebar counts
        if (response.data.counts && onCountsUpdate) {
          onCountsUpdate(response.data.counts);
        }
      } else {
        throw new Error(response.message || 'Failed to load area tasks');
      }
    } catch (err) {
      setError(err.message);
      console.error('Failed to load area tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (title) => {
    try {
      const response = await ApiService.post('/api/tasks', {
        task: { title, area_id: areaId }
      });
      
      if (response.success) {
        showNotification('Task created successfully!');
        await loadAreaTasks();
      } else {
        throw new Error(response.message || 'Failed to add task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to add task:', err);
    }
  };

  const completeTask = async (taskId) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/complete`);
      if (response.success) {
        showNotification('Task completed!');
        await loadAreaTasks();
      } else {
        throw new Error(response.message || 'Failed to complete task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to complete task:', err);
    }
  };

  const incompleteTask = async (taskId) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/incomplete`);
      if (response.success) {
        showNotification('Task marked as incomplete!');
        await loadAreaTasks();
      } else {
        throw new Error(response.message || 'Failed to mark task as incomplete');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to mark task as incomplete:', err);
    }
  };

  const moveToTrash = async (taskId) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/move_to_trash`);
      if (response.success) {
        showNotification('Task moved to trash!');
        await loadAreaTasks();
        if (response.data?.counts) {
          onCountsUpdate(response.data.counts);
        }
      } else {
        throw new Error(response.message || 'Failed to move task to trash');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to move task to trash:', err);
    }
  };

  const updateTask = async (taskId, taskData) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}`, { task: taskData });
      if (response.success) {
        showNotification('Task updated successfully!');
        setEditingTaskId(null);
        setEditFormData({});
        await loadAreaTasks();
        if (response.data?.counts) {
          onCountsUpdate(response.data.counts);
        }
      } else {
        throw new Error(response.message || 'Failed to update task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to update task:', err);
    }
  };

  const startEditingTask = (task) => {
    setEditingTaskId(task.id);
    setEditFormData({
      title: task.title || '',
      notes: task.notes || '',
      when_date: task.when_date || '',
      due_date: task.due_date || '',
      area_id: task.area_id || ''
    });
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
    setEditFormData({});
  };

  const handleEditFormChange = (field, value) => {
    setEditFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleEditFormSubmit = (e) => {
    e.preventDefault();
    if (!editFormData.title?.trim()) return;
    updateTask(editingTaskId, editFormData);
  };

  // Drag and drop functionality
  const handleTaskReorder = async (draggedTaskId, targetTaskId, tasks) => {
    try {
      const draggedIndex = tasks.findIndex(t => t.id === draggedTaskId);
      const targetIndex = tasks.findIndex(t => t.id === targetTaskId);
      
      if (draggedIndex === -1 || targetIndex === -1) return;
      
      const reorderedTasks = [...tasks];
      const [draggedTask] = reorderedTasks.splice(draggedIndex, 1);
      reorderedTasks.splice(targetIndex, 0, draggedTask);
      
      const taskPositions = reorderedTasks.map((task, index) => ({
        id: task.id,
        position: index + 1
      }));
      
      // Optimistically update UI
      const newTaskGroups = { ...taskGroups };
      Object.keys(newTaskGroups).forEach(areaName => {
        if (newTaskGroups[areaName].some(t => t.id === draggedTaskId)) {
          newTaskGroups[areaName] = reorderedTasks;
        }
      });
      setTaskGroups(newTaskGroups);
      
      const response = await ApiService.patch('/api/tasks/update_positions', {
        task_positions: taskPositions
      });
      
      if (!response.success) {
        await loadAreaTasks();
        throw new Error(response.message || 'Failed to update positions');
      }
      
      showNotification('Tasks reordered successfully!');
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to reorder tasks:', err);
      await loadAreaTasks();
    }
  };

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('text/plain', task.id.toString());
    e.dataTransfer.effectAllowed = 'move';
    e.currentTarget.style.opacity = '0.5';
    e.currentTarget.style.transform = 'rotate(2deg)';
  };

  const handleDragEnd = (e) => {
    e.currentTarget.style.opacity = '1';
    e.currentTarget.style.transform = 'none';
    setDragOverTaskId(null);
  };

  const handleDragOver = (e, taskId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverTaskId(taskId);
  };

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverTaskId(null);
    }
  };

  const handleDrop = (e, targetTask, tasks) => {
    e.preventDefault();
    const draggedTaskId = parseInt(e.dataTransfer.getData('text/plain'));
    
    if (draggedTaskId !== targetTask.id) {
      handleTaskReorder(draggedTaskId, targetTask.id, tasks);
    }
    
    setDragOverTaskId(null);
  };

  // Flatten all tasks from all groups for area view
  const allTasks = Object.values(taskGroups).flat();
  const totalTasks = allTasks.length;

  if (loading) {
    return (
      <div>
        <h1>Loading Area...</h1>
        <p>Loading tasks...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1>Error Loading Area</h1>
        <div style={{ color: 'red', padding: '10px', backgroundColor: '#fee' }}>
          <p>Error: {error}</p>
          <button onClick={loadAreaTasks} style={{ marginTop: '10px', padding: '5px 10px' }}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>{areaInfo?.name || 'Area'} Tasks</h1>
      
      {/* Notification */}
      {notification && (
        <div style={{ 
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '10px 15px',
          backgroundColor: notification.type === 'error' ? '#ff4444' : '#44aa44',
          color: 'white',
          borderRadius: '5px',
          zIndex: 1000,
          boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
        }}>
          {notification.message}
        </div>
      )}
      
      {/* Quick Add Form */}
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
        <h3>Add New Task</h3>
        <form onSubmit={(e) => {
          e.preventDefault();
          const input = e.target.querySelector('input');
          if (input.value.trim()) {
            addTask(input.value.trim());
            input.value = '';
          }
        }}>
          <input 
            type="text" 
            placeholder="Enter task title..."
            style={{ width: '300px', padding: '8px', marginRight: '10px' }}
          />
          <button 
            type="submit"
            style={{ padding: '8px 15px', backgroundColor: '#007AFF', color: 'white', border: 'none', borderRadius: '4px' }}
          >
            Add Task
          </button>
        </form>
      </div>

      {/* Tasks List */}
      <div>
        <h3>Tasks ({totalTasks})</h3>
        {totalTasks === 0 ? (
          <p style={{ fontStyle: 'italic', color: '#666' }}>No tasks found in this area</p>
        ) : (
          Object.entries(taskGroups).map(([areaName, tasks]) => (
            <div key={areaName}>
              <div className="area-group-header" style={{ padding: '12px 40px' }}>
                <h3 className={areaName === 'No Area' ? 'no-area' : ''}>
                  {areaName} ({tasks.length})
                </h3>
              </div>
              {tasks.map(task => (
                <div 
                  key={task.id}
                  className={`task-item ${task.completed ? 'completed' : ''} ${dragOverTaskId === task.id ? 'area-drop-target drag-over' : ''}`}
                  draggable={true}
                  onDragStart={(e) => handleDragStart(e, task)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => handleDragOver(e, task.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, task, tasks)}
                >
                  <div className="task-checkbox" 
                       onClick={() => task.completed ? incompleteTask(task.id) : completeTask(task.id)}>
                  </div>
                  
                  <div className="task-content">
                    <div className="task-title">{task.title}</div>
                    {task.notes && (
                      <div className="task-meta" style={{ marginTop: '4px', fontSize: '14px' }}>
                        {task.notes}
                      </div>
                    )}
                    {(task.when_date || task.due_date) && (
                      <div className="task-meta">
                        {task.when_date && (
                          <span className="task-date">When: {task.when_date}</span>
                        )}
                        {task.due_date && (
                          <span className="task-date">Due: {task.due_date}</span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                    {/* Edit button */}
                    {listType !== 'trash' && (
                      <button
                        onClick={() => editingTaskId === task.id ? cancelEditing() : startEditingTask(task)}
                        className={`btn ${editingTaskId === task.id ? 'btn-secondary' : 'btn-primary'}`}
                        style={{ fontSize: '12px', padding: '4px 8px' }}
                      >
                        {editingTaskId === task.id ? '✕' : '✏️'}
                      </button>
                    )}
                    {/* Trash/Restore button */}
                    {listType === 'trash' ? (
                      <button
                        onClick={() => restoreTask(task.id)}
                        className="btn btn-primary"
                        style={{ fontSize: '12px', padding: '4px 8px' }}
                      >
                        ↶ Restore
                      </button>
                    ) : (
                      <button
                        onClick={() => moveToTrash(task.id)}
                        className="btn btn-danger"
                        style={{ fontSize: '12px', padding: '4px 8px' }}
                      >
                        🗑
                      </button>
                    )}
                    {/* Delete button (only in trash) */}
                    {listType === 'trash' && (
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="btn btn-danger"
                        style={{ fontSize: '12px', padding: '4px 8px' }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  
                  {/* Inline edit form */}
                  {editingTaskId === task.id && (
                    <div style={{ 
                      position: 'absolute',
                      top: '100%',
                      left: '0',
                      right: '0',
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e5e7',
                      borderTop: 'none',
                      padding: '20px',
                      zIndex: 10
                    }}>
                      <form onSubmit={handleEditFormSubmit}>
                        <div className="form-group">
                          <input
                            type="text"
                            value={editFormData.title || ''}
                            onChange={(e) => handleEditFormChange('title', e.target.value)}
                            placeholder="What do you want to do?"
                            className="form-input"
                            required
                            autoFocus
                          />
                        </div>
                        <div className="form-group">
                          <textarea
                            value={editFormData.notes || ''}
                            onChange={(e) => handleEditFormChange('notes', e.target.value)}
                            placeholder="Add any additional notes..."
                            rows={3}
                            className="form-input form-textarea"
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                          <div className="form-group">
                            <label className="form-label">When</label>
                            <WhenDatePicker
                              value={editFormData.when_date || ''}
                              onChange={(value) => handleEditFormChange('when_date', value)}
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Due Date</label>
                            <input
                              type="date"
                              value={editFormData.due_date || ''}
                              onChange={(e) => handleEditFormChange('due_date', e.target.value)}
                              className="form-input"
                            />
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Area</label>
                          <select
                            value={editFormData.area_id || ''}
                            onChange={(e) => handleEditFormChange('area_id', e.target.value)}
                            className="form-input"
                          >
                            <option value="">Choose an area...</option>
                            {areas.map(area => (
                              <option key={area.id} value={area.id}>{area.name}</option>
                            ))}
                          </select>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                          <button type="submit" className="btn btn-primary">Save</button>
                          <button type="button" onClick={cancelEditing} className="btn btn-secondary">Cancel</button>
                          <button
                            type="button"
                            onClick={() => moveToTrash(task.id)}
                            className="btn btn-danger"
                            style={{ marginLeft: 'auto' }}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      {/* Area Info */}
      <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#f0f8ff', borderRadius: '8px' }}>
        <h3>Area Info:</h3>
        <p>Area: {areaInfo?.name || 'Unknown'}</p>
        <p>Tasks in this area: {totalTasks}</p>
        <p>💡 Tip: Completed tasks will appear in the "Logbook" list in the sidebar</p>
      </div>
    </div>
  );
};

// Logbook Page Component for viewing completed tasks
const LogbookPage = ({ user, csrfToken, onNavigate, onCountsUpdate }) => {
  const [taskGroups, setTaskGroups] = useState({});
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    loadCompletedTasks();
    loadAreas();
  }, []);

  // Auto-dismiss notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
  };

  const loadAreas = async () => {
    try {
      const response = await ApiService.get('/api/areas');
      if (response.success) {
        setAreas(response.data.areas || []);
      }
    } catch (err) {
      console.error('Failed to load areas:', err);
    }
  };

  const loadCompletedTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ApiService.get('/api/tasks/completed');
      
      if (response.success) {
        const taskGroups = response.data.task_groups || {};
        setTaskGroups(taskGroups);
        
        // Update sidebar counts
        if (response.data.counts && onCountsUpdate) {
          onCountsUpdate(response.data.counts);
        }
      } else {
        throw new Error(response.message || 'Failed to load completed tasks');
      }
    } catch (err) {
      setError(err.message);
      console.error('Failed to load completed tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const incompleteTask = async (taskId) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/incomplete`);
      if (response.success) {
        showNotification('Task marked as incomplete!');
        await loadCompletedTasks();
        if (response.data?.counts) {
          onCountsUpdate(response.data.counts);
        }
      } else {
        throw new Error(response.message || 'Failed to mark task as incomplete');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to mark task as incomplete:', err);
    }
  };

  const deleteTask = async (taskId) => {
    if (!confirm('Are you sure you want to permanently delete this completed task?')) return;
    
    try {
      const response = await ApiService.delete(`/api/tasks/${taskId}`);
      if (response.success) {
        showNotification('Task deleted permanently!');
        await loadCompletedTasks();
        if (response.data?.counts) {
          onCountsUpdate(response.data.counts);
        }
      } else {
        throw new Error(response.message || 'Failed to delete task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to delete task:', err);
    }
  };

  const formatCompletedDate = (completedAt) => {
    if (!completedAt) return '';
    const date = new Date(completedAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return `Today at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    }
  };

  const totalTasks = Object.values(taskGroups).reduce((total, tasks) => total + tasks.length, 0);

  if (loading) {
    return (
      <div>
        <h1>Logbook</h1>
        <p>Loading completed tasks...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1>Logbook</h1>
        <div style={{ color: 'red', padding: '10px', backgroundColor: '#fee' }}>
          <p>Error: {error}</p>
          <button onClick={loadCompletedTasks} style={{ marginTop: '10px', padding: '5px 10px' }}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>Logbook</h1>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        Your completed tasks - a record of your accomplishments! 🎉
      </p>
      
      {/* Notification */}
      {notification && (
        <div style={{ 
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '10px 15px',
          backgroundColor: notification.type === 'error' ? '#ff4444' : '#44aa44',
          color: 'white',
          borderRadius: '5px',
          zIndex: 1000,
          boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
        }}>
          {notification.message}
        </div>
      )}

      {/* Completed Tasks */}
      <div>
        <h3>Completed Tasks ({totalTasks})</h3>
        {totalTasks === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px', 
            backgroundColor: '#f9f9f9', 
            borderRadius: '8px',
            color: '#666'
          }}>
            <p style={{ fontSize: '1.2em', marginBottom: '10px' }}>No completed tasks yet</p>
            <p>Complete some tasks to see them here in your logbook!</p>
          </div>
        ) : (
          Object.entries(taskGroups).map(([areaName, tasks]) => (
            <div key={areaName} style={{ marginBottom: '30px' }}>
              <h4 style={{ 
                color: '#333', 
                borderBottom: '1px solid #ddd', 
                paddingBottom: '5px',
                marginBottom: '15px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span>{areaName} ({tasks.length})</span>
                <span style={{ fontSize: '0.8em', color: '#999' }}>✓ Completed</span>
              </h4>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {tasks.map(task => (
                  <li 
                    key={task.id}
                    style={{ 
                      padding: '15px', 
                      marginBottom: '10px', 
                      backgroundColor: '#f8fff8', 
                      border: '1px solid #d4edda',
                      borderRadius: '6px',
                      borderLeft: '4px solid #28a745'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                          <span style={{ color: '#28a745', fontSize: '1.2em' }}>✓</span>
                          <strong style={{ textDecoration: 'line-through', color: '#666' }}>
                            {task.title}
                          </strong>
                        </div>
                        {task.notes && (
                          <p style={{ margin: '8px 0 8px 28px', color: '#666', fontSize: '0.9em', fontStyle: 'italic' }}>
                            {task.notes}
                          </p>
                        )}
                        <div style={{ marginLeft: '28px', fontSize: '0.8em', color: '#888' }}>
                          <div style={{ marginBottom: '4px' }}>
                            <strong>Completed:</strong> {formatCompletedDate(task.completed_at)}
                          </div>
                          {(task.when_date || task.due_date) && (
                            <div>
                              {task.when_date && (
                                <span style={{ marginRight: '15px' }}>
                                  <strong>Was scheduled:</strong> {task.when_date}
                                </span>
                              )}
                              {task.due_date && (
                                <span>
                                  <strong>Was due:</strong> {task.due_date}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '5px', marginLeft: '15px' }}>
                        {/* Restore button */}
                        <button
                          onClick={() => incompleteTask(task.id)}
                          style={{ 
                            padding: '6px 12px', 
                            fontSize: '0.8em', 
                            backgroundColor: '#ffc107', 
                            color: '#212529', 
                            border: 'none', 
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontWeight: '500'
                          }}
                          title="Mark as incomplete and move back to active tasks"
                        >
                          ↶ Restore
                        </button>
                        {/* Delete button */}
                        <button
                          onClick={() => deleteTask(task.id)}
                          style={{ 
                            padding: '6px 12px', 
                            fontSize: '0.8em', 
                            backgroundColor: '#dc3545', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontWeight: '500'
                          }}
                          title="Permanently delete this completed task"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>

      {/* Logbook Info */}
      <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#e8f5e8', borderRadius: '8px', border: '1px solid #d4edda' }}>
        <h3 style={{ color: '#155724', marginTop: 0 }}>📊 Logbook Stats</h3>
        <p style={{ color: '#155724' }}>Total completed tasks: <strong>{totalTasks}</strong></p>
        <p style={{ color: '#155724' }}>Areas with completed tasks: <strong>{Object.keys(taskGroups).length}</strong></p>
        <p style={{ color: '#666', fontSize: '0.9em', marginBottom: 0 }}>
          💡 Tip: Use "Restore" to move a task back to your active lists, or "Delete" to permanently remove it from your logbook.
        </p>
      </div>
    </div>
  );
};

// Search Page Component for filtering tasks across all lists
const SearchPage = ({ user, csrfToken, onNavigate, onCountsUpdate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  useEffect(() => {
    loadAllTasks();
    loadAreas();
  }, []);

  // Search when query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, allTasks]);

  // Auto-dismiss notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
  };

  const loadAreas = async () => {
    try {
      const response = await ApiService.get('/api/areas');
      if (response.success) {
        setAreas(response.data.areas || []);
      }
    } catch (err) {
      console.error('Failed to load areas:', err);
    }
  };

  const loadAllTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load tasks from all smart lists
      const endpoints = ['today', 'upcoming', 'anytime', 'someday', 'completed', 'trash'];
      const allTasksData = [];
      
      for (const endpoint of endpoints) {
        try {
          const response = await ApiService.get(`/api/tasks/${endpoint}`);
          if (response.success && response.data.task_groups) {
            Object.values(response.data.task_groups).forEach(tasks => {
              tasks.forEach(task => {
                // Add list type to task for context
                allTasksData.push({ ...task, list_type: endpoint });
              });
            });
          }
        } catch (err) {
          console.warn(`Failed to load ${endpoint} tasks:`, err);
        }
      }
      
      // Load area tasks
      try {
        const areasResponse = await ApiService.get('/api/areas');
        if (areasResponse.success && areasResponse.data.areas) {
          for (const area of areasResponse.data.areas) {
            try {
              const areaTasksResponse = await ApiService.get(`/api/areas/${area.id}/tasks`);
              if (areaTasksResponse.success && areaTasksResponse.data.task_groups) {
                Object.values(areaTasksResponse.data.task_groups).forEach(tasks => {
                  tasks.forEach(task => {
                    // Only add if not already included from smart lists
                    if (!allTasksData.find(t => t.id === task.id)) {
                      allTasksData.push({ ...task, list_type: 'area', area_name: area.name });
                    }
                  });
                });
              }
            } catch (err) {
              console.warn(`Failed to load tasks for area ${area.name}:`, err);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load area tasks:', err);
      }
      
      setAllTasks(allTasksData);
    } catch (err) {
      setError(err.message);
      console.error('Failed to load tasks for search:', err);
    } finally {
      setLoading(false);
    }
  };

  const performSearch = (query) => {
    setSearching(true);
    
    const searchTerms = query.toLowerCase().trim().split(/\s+/);
    
    const results = allTasks.filter(task => {
      const searchableText = [
        task.title || '',
        task.notes || '',
        task.area_name || '',
        task.when_date || '',
        task.due_date || ''
      ].join(' ').toLowerCase();
      
      return searchTerms.every(term => searchableText.includes(term));
    });
    
    // Sort results by relevance (title matches first, then by completion status)
    results.sort((a, b) => {
      const aTitle = (a.title || '').toLowerCase();
      const bTitle = (b.title || '').toLowerCase();
      const queryLower = query.toLowerCase();
      
      const aTitleMatch = aTitle.includes(queryLower);
      const bTitleMatch = bTitle.includes(queryLower);
      
      if (aTitleMatch && !bTitleMatch) return -1;
      if (!aTitleMatch && bTitleMatch) return 1;
      
      // Then by completion status (incomplete first)
      if (!a.completed && b.completed) return -1;
      if (a.completed && !b.completed) return 1;
      
      return 0;
    });
    
    setSearchResults(results);
    setSearching(false);
  };

  const highlightText = (text, query) => {
    if (!query.trim() || !text) return text;
    
    const searchTerms = query.toLowerCase().trim().split(/\s+/);
    let highlightedText = text;
    
    searchTerms.forEach(term => {
      const regex = new RegExp(`(${term})`, 'gi');
      highlightedText = highlightedText.replace(regex, '<mark style="background-color: #ffeb3b; padding: 1px 2px;">$1</mark>');
    });
    
    return { __html: highlightedText };
  };

  const getTaskListName = (task) => {
    if (task.list_type === 'area') return task.area_name || 'Unknown Area';
    
    const listNames = {
      today: 'Today',
      upcoming: 'Upcoming',
      anytime: 'Anytime',
      someday: 'Someday',
      completed: 'Logbook',
      trash: 'Trash'
    };
    
    return listNames[task.list_type] || task.list_type;
  };

  const completeTask = async (taskId) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/complete`);
      if (response.success) {
        showNotification('Task completed!');
        await loadAllTasks();
      } else {
        throw new Error(response.message || 'Failed to complete task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to complete task:', err);
    }
  };

  const incompleteTask = async (taskId) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/incomplete`);
      if (response.success) {
        showNotification('Task marked as incomplete!');
        await loadAllTasks();
      } else {
        throw new Error(response.message || 'Failed to mark task as incomplete');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to mark task as incomplete:', err);
    }
  };

  const moveToTrash = async (taskId) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/move_to_trash`);
      if (response.success) {
        showNotification('Task moved to trash!');
        await loadAllTasks();
      } else {
        throw new Error(response.message || 'Failed to move task to trash');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to move task to trash:', err);
    }
  };

  const restoreTask = async (taskId) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/restore`);
      if (response.success) {
        showNotification('Task restored successfully!');
        await loadAllTasks();
      } else {
        throw new Error(response.message || 'Failed to restore task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to restore task:', err);
    }
  };

  const updateTask = async (taskId, taskData) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}`, { task: taskData });
      if (response.success) {
        showNotification('Task updated successfully!');
        setEditingTaskId(null);
        setEditFormData({});
        await loadAllTasks();
      } else {
        throw new Error(response.message || 'Failed to update task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to update task:', err);
    }
  };

  const startEditingTask = (task) => {
    setEditingTaskId(task.id);
    setEditFormData({
      title: task.title || '',
      notes: task.notes || '',
      when_date: task.when_date || '',
      due_date: task.due_date || '',
      area_id: task.area_id || ''
    });
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
    setEditFormData({});
  };

  const handleEditFormChange = (field, value) => {
    setEditFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleEditFormSubmit = (e) => {
    e.preventDefault();
    if (!editFormData.title?.trim()) return;
    updateTask(editingTaskId, editFormData);
  };

  if (loading) {
    return (
      <div>
        <h1>Search Tasks</h1>
        <p>Loading tasks for search...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1>Search Tasks</h1>
        <div style={{ color: 'red', padding: '10px', backgroundColor: '#fee' }}>
          <p>Error: {error}</p>
          <button onClick={loadAllTasks} style={{ marginTop: '10px', padding: '5px 10px' }}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>Search Tasks</h1>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        Search across all your tasks, notes, and areas 🔍
      </p>
      
      {/* Notification */}
      {notification && (
        <div style={{ 
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '10px 15px',
          backgroundColor: notification.type === 'error' ? '#ff4444' : '#44aa44',
          color: 'white',
          borderRadius: '5px',
          zIndex: 1000,
          boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
        }}>
          {notification.message}
        </div>
      )}

      {/* Search Input */}
      <div style={{ marginBottom: '30px' }}>
        <input
          type="text"
          placeholder="Search tasks, notes, areas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            maxWidth: '600px',
            padding: '15px 20px',
            fontSize: '16px',
            border: '2px solid #007AFF',
            borderRadius: '8px',
            outline: 'none'
          }}
          autoFocus
        />
        <p style={{ color: '#666', fontSize: '0.9em', marginTop: '8px' }}>
          💡 Tip: Search by task title, notes, area name, or dates. Use multiple words to narrow results.
        </p>
      </div>

      {/* Search Results */}
      <div>
        {!searchQuery.trim() ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px', 
            backgroundColor: '#f9f9f9', 
            borderRadius: '8px',
            color: '#666'
          }}>
            <p style={{ fontSize: '1.2em', marginBottom: '10px' }}>Start typing to search</p>
            <p>Search across {allTasks.length} tasks in all your lists and areas</p>
          </div>
        ) : searching ? (
          <p>Searching...</p>
        ) : searchResults.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px', 
            backgroundColor: '#fff3cd', 
            borderRadius: '8px',
            color: '#856404',
            border: '1px solid #ffeaa7'
          }}>
            <p style={{ fontSize: '1.2em', marginBottom: '10px' }}>No tasks found</p>
            <p>Try different search terms or check your spelling</p>
          </div>
        ) : (
          <div>
            <h3>Search Results ({searchResults.length})</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {searchResults.map(task => (
                <li 
                  key={task.id}
                  style={{ 
                    padding: '15px', 
                    marginBottom: '10px', 
                    backgroundColor: task.completed ? '#f8fff8' : 'white', 
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    borderLeft: task.completed ? '4px solid #28a745' : '4px solid #007AFF'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                        {task.completed && <span style={{ color: '#28a745', fontSize: '1.2em' }}>✓</span>}
                        <strong 
                          style={{ textDecoration: task.completed ? 'line-through' : 'none' }}
                          dangerouslySetInnerHTML={highlightText(task.title, searchQuery)}
                        />
                        <span style={{ 
                          fontSize: '0.8em', 
                          backgroundColor: '#e9ecef', 
                          color: '#495057',
                          padding: '2px 6px',
                          borderRadius: '3px'
                        }}>
                          {getTaskListName(task)}
                        </span>
                      </div>
                      {task.notes && (
                        <p 
                          style={{ margin: '8px 0', color: '#666', fontSize: '0.9em' }}
                          dangerouslySetInnerHTML={highlightText(task.notes, searchQuery)}
                        />
                      )}
                      {(task.when_date || task.due_date) && (
                        <div style={{ marginTop: '5px', fontSize: '0.8em', color: '#888' }}>
                          {task.when_date && (
                            <span style={{ marginRight: '15px' }}>
                              When: <span dangerouslySetInnerHTML={highlightText(task.when_date, searchQuery)} />
                            </span>
                          )}
                          {task.due_date && (
                            <span>
                              Due: <span dangerouslySetInnerHTML={highlightText(task.due_date, searchQuery)} />
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '5px', marginLeft: '15px' }}>
                      {/* Edit button */}
                      {task.list_type !== 'trash' && (
                        <button
                          onClick={() => editingTaskId === task.id ? cancelEditing() : startEditingTask(task)}
                          style={{ 
                            padding: '4px 8px', 
                            fontSize: '0.8em', 
                            backgroundColor: editingTaskId === task.id ? '#666' : '#007AFF', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '3px',
                            cursor: 'pointer'
                          }}
                        >
                          {editingTaskId === task.id ? '✕ Cancel' : '✏️ Edit'}
                        </button>
                      )}
                      {/* Complete/Incomplete button */}
                      {task.list_type !== 'trash' && (
                        task.completed ? (
                          <button
                            onClick={() => incompleteTask(task.id)}
                            style={{ 
                              padding: '4px 8px', 
                              fontSize: '0.8em', 
                              backgroundColor: '#ffa500', 
                              color: 'white', 
                              border: 'none', 
                              borderRadius: '3px',
                              cursor: 'pointer'
                            }}
                          >
                            ↶ Undo
                          </button>
                        ) : (
                          <button
                            onClick={() => completeTask(task.id)}
                            style={{ 
                              padding: '4px 8px', 
                              fontSize: '0.8em', 
                              backgroundColor: '#44aa44', 
                              color: 'white', 
                              border: 'none', 
                              borderRadius: '3px',
                              cursor: 'pointer'
                            }}
                          >
                            ✓ Done
                          </button>
                        )
                      )}
                      {/* Trash/Restore button */}
                      {task.list_type === 'trash' ? (
                        <button
                          onClick={() => restoreTask(task.id)}
                          style={{ 
                            padding: '4px 8px', 
                            fontSize: '0.8em', 
                            backgroundColor: '#007AFF', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '3px',
                            cursor: 'pointer'
                          }}
                        >
                          ↶ Restore
                        </button>
                      ) : (
                        <button
                          onClick={() => moveToTrash(task.id)}
                          style={{ 
                            padding: '4px 8px', 
                            fontSize: '0.8em', 
                            backgroundColor: '#ff6666', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '3px',
                            cursor: 'pointer'
                          }}
                        >
                          🗑 Trash
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {/* Inline edit form */}
                  {editingTaskId === task.id && (
                    <div style={{ 
                      marginTop: '15px', 
                      padding: '20px', 
                      backgroundColor: '#fafafa', 
                      border: '1px solid #ddd', 
                      borderRadius: '6px' 
                    }}>
                      <form onSubmit={handleEditFormSubmit}>
                        <div style={{ marginBottom: '12px' }}>
                          <input
                            type="text"
                            value={editFormData.title || ''}
                            onChange={(e) => handleEditFormChange('title', e.target.value)}
                            placeholder="What do you want to do?"
                            style={{
                              width: '100%',
                              padding: '12px 16px',
                              border: '1px solid #007aff',
                              borderRadius: '6px',
                              fontSize: '16px',
                              fontWeight: '400'
                            }}
                            required
                            autoFocus
                          />
                        </div>
                        <div style={{ marginBottom: '12px' }}>
                          <textarea
                            value={editFormData.notes || ''}
                            onChange={(e) => handleEditFormChange('notes', e.target.value)}
                            placeholder="Add any additional notes..."
                            rows={3}
                            style={{
                              width: '100%',
                              padding: '12px 16px',
                              border: '1px solid #d1d1d6',
                              borderRadius: '6px',
                              fontSize: '14px',
                              resize: 'vertical',
                              minHeight: '60px',
                              fontFamily: 'inherit'
                            }}
                          />
                        </div>
                        <div style={{ 
                          display: 'grid', 
                          gridTemplateColumns: '1fr 1fr', 
                          gap: '20px', 
                          marginBottom: '12px' 
                        }}>
                          <div>
                            <label style={{ 
                              display: 'block', 
                              fontSize: '14px', 
                              fontWeight: '500', 
                              color: '#1d1d1f', 
                              marginBottom: '6px' 
                            }}>
                              When
                            </label>
                            <WhenDatePicker
                              value={editFormData.when_date || ''}
                              onChange={(value) => handleEditFormChange('when_date', value)}
                            />
                          </div>
                          <div>
                            <label style={{ 
                              display: 'block', 
                              fontSize: '14px', 
                              fontWeight: '500', 
                              color: '#1d1d1f', 
                              marginBottom: '6px' 
                            }}>
                              Due Date
                            </label>
                            <input
                              type="date"
                              value={editFormData.due_date || ''}
                              onChange={(e) => handleEditFormChange('due_date', e.target.value)}
                              style={{
                                width: '100%',
                                padding: '12px 16px',
                                border: '1px solid #d1d1d6',
                                borderRadius: '6px',
                                fontSize: '16px'
                              }}
                            />
                          </div>
                        </div>
                        <div style={{ marginBottom: '12px' }}>
                          <label style={{ 
                            display: 'block', 
                            fontSize: '14px', 
                            fontWeight: '500', 
                            color: '#1d1d1f', 
                            marginBottom: '6px' 
                          }}>
                            Area
                          </label>
                          <select
                            value={editFormData.area_id || ''}
                            onChange={(e) => handleEditFormChange('area_id', e.target.value)}
                            style={{
                              width: '100%',
                              padding: '12px 16px',
                              border: '1px solid #d1d1d6',
                              borderRadius: '6px',
                              fontSize: '16px'
                            }}
                          >
                            <option value="">Choose an area...</option>
                            {areas.map(area => (
                              <option key={area.id} value={area.id}>{area.name}</option>
                            ))}
                          </select>
                        </div>
                        <div style={{ 
                          display: 'flex', 
                          gap: '12px', 
                          alignItems: 'center', 
                          marginTop: '20px' 
                        }}>
                          <button
                            type="submit"
                            style={{
                              padding: '12px 24px',
                              fontSize: '16px',
                              fontWeight: '500',
                              backgroundColor: '#007aff',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer'
                            }}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditing}
                            style={{
                              padding: '12px 24px',
                              fontSize: '16px',
                              fontWeight: '500',
                              backgroundColor: '#f5f5f7',
                              color: '#1d1d1f',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer'
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Search Stats */}
      {searchQuery.trim() && (
        <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '8px', border: '1px solid #bbdefb' }}>
          <h3 style={{ color: '#1565c0', marginTop: 0 }}>🔍 Search Stats</h3>
          <p style={{ color: '#1565c0' }}>
            Found <strong>{searchResults.length}</strong> results out of <strong>{allTasks.length}</strong> total tasks
          </p>
          <p style={{ color: '#666', fontSize: '0.9em', marginBottom: 0 }}>
            💡 Tip: Click on a task to edit it directly from search results!
          </p>
        </div>
      )}
    </div>
  );
};

// Main App component
const App = ({ user, csrfToken }) => {
  const [currentPage, setCurrentPage] = useState('today');
  const [counts, setCounts] = useState({});

  const handleCountsUpdate = (newCounts) => {
    setCounts(newCounts);
  };

  // Check if current page is an area
  const isAreaPage = currentPage.startsWith('area-');
  const areaId = isAreaPage ? currentPage.replace('area-', '') : null;

  return (
    <div className="app-container">
      <Sidebar user={user} currentPage={currentPage} onNavigate={(page) => setCurrentPage(page)} counts={counts} />
      
      <main className="main-content">
        {isAreaPage ? (
          <AreaPage areaId={areaId} user={user} csrfToken={csrfToken} onNavigate={(page) => setCurrentPage(page)} onCountsUpdate={handleCountsUpdate} />
        ) : currentPage === 'completed' ? (
          <LogbookPage user={user} csrfToken={csrfToken} onNavigate={(page) => setCurrentPage(page)} onCountsUpdate={handleCountsUpdate} />
        ) : currentPage === 'search' ? (
          <SearchPage user={user} csrfToken={csrfToken} onNavigate={(page) => setCurrentPage(page)} onCountsUpdate={handleCountsUpdate} />
        ) : (
          <TaskListPage 
            listType={currentPage} 
            user={user} 
            csrfToken={csrfToken}
            onNavigate={(page) => setCurrentPage(page)}
            onCountsUpdate={handleCountsUpdate}
          />
        )}
      </main>
    </div>
  );
};

document.addEventListener('DOMContentLoaded', function() {
  const container = document.getElementById('react-app-root');
  
  if (container) {
    // Get user data and CSRF token from data attributes
    const userData = JSON.parse(container.dataset.user || '{}');
    const csrfToken = container.dataset.csrfToken;
    
    // Create root and render app
    const root = createRoot(container);
    root.render(<App user={userData} csrfToken={csrfToken} />);
  }
}); 