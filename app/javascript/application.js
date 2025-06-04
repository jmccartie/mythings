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
const TaskListPage = ({ listType, user, csrfToken, onNavigate, onCountsUpdate, refreshTrigger }) => {
  const [taskGroups, setTaskGroups] = useState({});
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [listName, setListName] = useState('');
  const [notification, setNotification] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [dragOverTaskId, setDragOverTaskId] = useState(null);
  const [showNewTaskForm, setShowNewTaskForm] = useState(false);
  const [newTaskData, setNewTaskData] = useState({
    title: '',
    notes: '',
    when_date: '',
    due_date: '',
    area_id: ''
  });

  // Helper function to get due date status
  const getDueDateStatus = (dueDate) => {
    if (!dueDate) return null;
    
    const due = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { status: 'overdue', text: 'Overdue' };
    if (diffDays === 0) return { status: 'today', text: 'Due today' };
    if (diffDays === 1) return { status: 'tomorrow', text: 'Due tomorrow' };
    return { status: 'future', text: `${diffDays} days` };
  };

  // Helper function to format when date
  const formatWhenDate = (whenDate) => {
    if (!whenDate) return null;
    const date = new Date(whenDate + 'T00:00:00');
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: '2-digit' 
    });
  };

  useEffect(() => {
    loadTasks();
    loadAreas();
  }, [listType, refreshTrigger]);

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

  const handleNewTaskSubmit = async (e) => {
    e.preventDefault();
    if (!newTaskData.title?.trim()) return;

    try {
      const taskData = {
        title: newTaskData.title.trim(),
        notes: newTaskData.notes || '',
        when_date: newTaskData.when_date || null,
        due_date: newTaskData.due_date || null,
        area_id: newTaskData.area_id || null
      };

      // Set when_date based on listType if not already set
      if (!taskData.when_date) {
        const today = new Date().toISOString().split('T')[0];
        if (listType === 'today') {
          taskData.when_date = today;
        } else if (listType === 'upcoming') {
          // Set to tomorrow for upcoming
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          taskData.when_date = tomorrow.toISOString().split('T')[0];
        }
        // For anytime and someday, leave when_date as null
      }

      const response = await ApiService.post('/api/tasks', { task: taskData });
      
      if (response.success) {
        showNotification('Task created successfully!');
        setShowNewTaskForm(false);
        setNewTaskData({ title: '', notes: '', when_date: '', due_date: '', area_id: '' });
        await loadTasks();
      } else {
        throw new Error(response.message || 'Failed to create task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to create task:', err);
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
        <div>
          <h1 className="content-title">{listName}</h1>
          <p className="content-subtitle">
            {listType === 'today' && 'Tasks scheduled for today'}
            {listType === 'upcoming' && 'Tasks coming up soon'}
            {listType === 'anytime' && 'Tasks you can do anytime'}
            {listType === 'someday' && 'Tasks for someday/maybe'}
            {listType === 'completed' && 'Your completed tasks'}
            {listType === 'trash' && 'Deleted tasks'}
          </p>
        </div>
        {!['completed', 'trash'].includes(listType) && (
          <button
            onClick={() => setShowNewTaskForm(!showNewTaskForm)}
            className={`btn ${showNewTaskForm ? 'btn-secondary' : 'btn-primary'}`}
          >
            {showNewTaskForm ? 'Cancel' : 'New task'}
          </button>
        )}
      </div>
      
      {/* Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}
      
      {/* New Task Form */}
      {showNewTaskForm && !['completed', 'trash'].includes(listType) && (
        <div className="task-edit-form" style={{ position: 'relative', top: 'auto', left: 'auto', right: 'auto', margin: '0 40px 20px', border: '1px solid #e5e5e7' }}>
          <form onSubmit={handleNewTaskSubmit}>
            <div className="form-group">
              <input
                type="text"
                value={newTaskData.title || ''}
                onChange={(e) => setNewTaskData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="What do you want to do?"
                className="form-input"
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <textarea
                value={newTaskData.notes || ''}
                onChange={(e) => setNewTaskData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Add any additional notes..."
                rows={3}
                className="form-input form-textarea"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label">When</label>
                <WhenDatePicker
                  value={newTaskData.when_date || ''}
                  onChange={(value) => setNewTaskData(prev => ({ ...prev, when_date: value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input
                  type="date"
                  value={newTaskData.due_date || ''}
                  onChange={(e) => setNewTaskData(prev => ({ ...prev, due_date: e.target.value }))}
                  className="form-input"
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Area</label>
              <select
                value={newTaskData.area_id || ''}
                onChange={(e) => setNewTaskData(prev => ({ ...prev, area_id: e.target.value }))}
                className="form-input"
              >
                <option value="">Choose an area...</option>
                {areas.map(area => (
                  <option key={area.id} value={area.id}>{area.name}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <button type="submit" className="btn btn-primary">Create Task</button>
              <button type="button" onClick={() => { setShowNewTaskForm(false); setNewTaskData({ title: '', notes: '', when_date: '', due_date: '', area_id: '' }); }} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}
      
      {/* Task Groups */}
      <div className="task-list">
        {listType === 'trash' && totalTasks > 0 && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: '0 40px 16px' }}>
            <button
              onClick={emptyTrash}
              className="btn btn-danger"
            >
              🗑️ Empty Trash ({totalTasks})
            </button>
          </div>
        )}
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
              <div className="area-group-header">
                {tasks.length > 0 && tasks[0].area && (
                  <span 
                    className="area-color-circle"
                    style={{ backgroundColor: tasks[0].area.color || '#007aff' }}
                  />
                )}
                <h3 className={areaName === 'No Area' ? 'no-area' : ''}>
                  {areaName}
                </h3>
                <span className="area-task-count">
                  {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
                </span>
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
                  <div 
                    className="task-checkbox"
                    onClick={() => task.completed ? incompleteTask(task.id) : completeTask(task.id)}
                  >
                  </div>
                  
                  <div 
                    className="task-content"
                    onClick={(e) => {
                      e.stopPropagation();
                      editingTaskId === task.id ? cancelEditing() : startEditingTask(task);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="task-title">{task.title}</div>
                        {task.notes && (
                          <div className="task-meta" style={{ marginTop: '4px', fontSize: '14px' }}>
                            {task.notes}
                          </div>
                        )}
                        {task.when_date && listType !== 'today' && (
                          <div className="task-meta">
                            <span 
                              className="task-when-date"
                              style={{
                                color: '#007aff',
                                fontSize: '12px',
                                fontWeight: '500'
                              }}
                            >
                              {formatWhenDate(task.when_date)}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {/* Due date flag */}
                      {task.due_date && !task.completed && (() => {
                        const dueDateStatus = getDueDateStatus(task.due_date);
                        return dueDateStatus && (
                          <div 
                            className="due-date-flag"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              marginLeft: '12px',
                              flexShrink: 0,
                              backgroundColor: 'rgba(255, 59, 48, 0.1)',
                              borderRadius: '12px',
                              padding: '4px 8px'
                            }}
                          >
                            <span style={{ color: '#ff3b30', fontSize: '14px' }}>🚩</span>
                            <span 
                              className={`due-date-text ${dueDateStatus.status}`}
                              style={{
                                fontSize: '12px',
                                fontWeight: '500',
                                color: dueDateStatus.status === 'overdue' ? '#ff3b30' : 
                                       dueDateStatus.status === 'today' ? '#ff9500' : '#86868b'
                              }}
                            >
                              {dueDateStatus.text}
                            </span>
                          </div>
                        );
                      })()}
                    </div>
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
const Sidebar = ({ user, currentPage, onNavigate, counts, onRefresh }) => {
  const [areas, setAreas] = useState([]);
  const [showAreaForm, setShowAreaForm] = useState(false);
  const [newAreaName, setNewAreaName] = useState('');
  const [notification, setNotification] = useState(null);
  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [dragOverArea, setDragOverArea] = useState(null);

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
        onRefresh();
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
        onRefresh();
      } else {
        throw new Error(response.message || 'Failed to delete area');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to delete area:', err);
    }
  };

  const quickAddTask = async (e) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;

    try {
      const response = await ApiService.post('/api/tasks', {
        task: { title: quickTaskTitle.trim() }
      });
      
      if (response.success) {
        showNotification('Task added to Anytime!');
        setQuickTaskTitle('');
        // Navigate to anytime to show the new task
        onNavigate('anytime');
        onRefresh();
      } else {
        throw new Error(response.message || 'Failed to add task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to add task:', err);
    }
  };

  // Drag and drop handlers for moving tasks to areas
  const handleAreaDragOver = (e, areaId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverArea(areaId);
  };

  const handleAreaDragLeave = (e, areaId) => {
    // Only clear if we're actually leaving the area (not entering a child element)
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverArea(null);
    }
  };

  const handleAreaDrop = async (e, areaId) => {
    e.preventDefault();
    setDragOverArea(null);
    
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/update_area`, {
        area_id: areaId
      });
      
      if (response.success) {
        showNotification(`Task moved to ${areas.find(a => a.id === parseInt(areaId))?.name || 'area'}!`);
        onRefresh();
      } else {
        throw new Error(response.message || 'Failed to move task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to move task to area:', err);
    }
  };

  // Handle dropping task to "No Area"
  const handleNoAreaDrop = async (e) => {
    e.preventDefault();
    setDragOverArea(null);
    
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}/update_area`, {
        area_id: null
      });
      
      if (response.success) {
        showNotification('Task moved to No Area!');
        onRefresh();
      } else {
        throw new Error(response.message || 'Failed to move task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to move task to no area:', err);
    }
  };

  // Generate a consistent color for each area based on its name
  const getAreaColor = (areaName) => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
      '#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D7BDE2'
    ];
    
    // Simple hash function to get consistent color for area name
    let hash = 0;
    for (let i = 0; i < areaName.length; i++) {
      hash = areaName.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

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
      
      {/* Quick Add Task */}
      <div className="sidebar-quick-add">
        <form onSubmit={quickAddTask}>
          <div className="form-group" style={{ marginBottom: '0' }}>
            <input
              type="text"
              placeholder="Quick add to Today..."
              value={quickTaskTitle}
              onChange={(e) => setQuickTaskTitle(e.target.value)}
              className="form-input"
            />
          </div>
        </form>
      </div>
      
      <nav className="sidebar-nav">
        {/* Smart Lists Navigation */}
        <div className="nav-section">
          <div 
            className={`area-section-header ${dragOverArea === 'no-area' ? 'drag-over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDragOverArea('no-area'); }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragOverArea(null); }}
            onDrop={handleNoAreaDrop}
          >
            <h3>Smart Lists</h3>
            {dragOverArea === 'no-area' && <span className="area-drop-hint">Drop to remove from area</span>}
          </div>
          <ul>
            {[
              { key: 'today', label: 'Today', icon: '📅', count: counts?.today || 0 },
              { key: 'upcoming', label: 'Upcoming', icon: '📆', count: counts?.upcoming || 0 },
              { key: 'anytime', label: 'Anytime', icon: '📝', count: counts?.anytime || 0 },
              { key: 'someday', label: 'Someday', icon: '🌙', count: counts?.someday || 0 }
            ].map(item => (
              <li key={item.key}>
                <a 
                  href="#"
                  onClick={(e) => { e.preventDefault(); onNavigate(item.key); }}
                  className={`nav-link ${currentPage === item.key ? 'active' : ''}`}
                >
                  <span className="nav-icon">{item.icon}</span>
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

        {/* Logbook and Trash Section */}
        <div className="nav-section">
          <ul>
            {[
              { key: 'completed', label: 'Logbook', icon: '📖', count: counts?.completed || 0 },
              { key: 'trash', label: 'Trash', icon: '🗑️', count: counts?.trash || 0 }
            ].map(item => (
              <li key={item.key}>
                <a 
                  href="#"
                  onClick={(e) => { e.preventDefault(); onNavigate(item.key); }}
                  className={`nav-link ${currentPage === item.key ? 'active' : ''}`}
                >
                  <span className="nav-icon">{item.icon}</span>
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
                <div
                  className={`area-item ${dragOverArea === area.id ? 'drag-over' : ''}`}
                  onDragOver={(e) => handleAreaDragOver(e, area.id)}
                  onDragLeave={(e) => handleAreaDragLeave(e, area.id)}
                  onDrop={(e) => handleAreaDrop(e, area.id)}
                >
                  <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); onNavigate(`area-${area.id}`); }}
                    className={`nav-link ${currentPage === `area-${area.id}` ? 'active' : ''}`}
                  >
                    <span className="nav-icon">
                      <span 
                        style={{
                          display: 'inline-block',
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: area.color || '#007aff'
                        }}
                      />
                    </span>
                    <span className="nav-text">{area.name}</span>
                    <span className="nav-count">{area.active_tasks_count || 0}</span>
                  </a>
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
            className="btn btn-secondary sign-out-btn"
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

// LogbookPage Component
const LogbookPage = ({ user, csrfToken, onNavigate, onCountsUpdate, refreshTrigger }) => {
  const [taskGroups, setTaskGroups] = useState({});
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [listName, setListName] = useState('');
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    loadTasks();
    loadAreas();
  }, [refreshTrigger]);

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
      const response = await ApiService.get('/api/tasks/completed');
      
      if (response.success) {
        const taskGroups = response.data.task_groups || {};
        setTaskGroups(taskGroups);
        setListName(response.data.list_name || 'Logbook');
        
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

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100%',
        fontSize: '16px',
        color: '#86868b'
      }}>
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100%',
        fontSize: '16px',
        color: '#ff3b30'
      }}>
        Error: {error}
      </div>
    );
  }

  return (
    <div className="task-list-container">
      {/* Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* Content header */}
      <div className="content-header">
        <div>
          <h1 className="content-title">{listName}</h1>
          <p className="content-subtitle">Completed tasks</p>
        </div>
      </div>

      {/* Task Groups */}
      <div className="task-groups">
        {Object.keys(taskGroups).length === 0 ? (
          <div className="empty-state">
            <p>No completed tasks yet.</p>
          </div>
        ) : (
          Object.entries(taskGroups).map(([groupName, tasks]) => (
            <div key={groupName} className="task-group">
              <div className="task-group-header">
                <span className="task-group-name">{groupName}</span>
                <span className="task-group-count">{tasks.length} tasks</span>
              </div>
              
              {tasks.map(task => (
                <div key={task.id} className="task-item completed">
                  <div className="task-content">
                    <div className="task-main">
                      <div className="task-title">{task.title}</div>
                      {task.notes && (
                        <div className="task-notes">{task.notes}</div>
                      )}
                      <div className="task-meta">
                        {task.area && (
                          <span className="task-area">
                            <span 
                              className="area-color" 
                              style={{ backgroundColor: task.area.color || '#007aff' }}
                            />
                            {task.area.name}
                          </span>
                        )}
                        {task.completed_at && (
                          <span className="task-completed-date">
                            Completed {new Date(task.completed_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="task-actions">
                    <button
                      onClick={() => incompleteTask(task.id)}
                      className="btn btn-secondary btn-sm"
                      title="Mark as incomplete"
                    >
                      ↶
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="btn btn-danger btn-sm"
                      title="Delete task"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// AreaPage Component
const AreaPage = ({ areaId, user, csrfToken, onNavigate, onCountsUpdate, refreshTrigger }) => {
  const [taskGroups, setTaskGroups] = useState({});
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [listName, setListName] = useState('');
  const [currentArea, setCurrentArea] = useState(null);
  const [notification, setNotification] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [dragOverTaskId, setDragOverTaskId] = useState(null);
  const [showNewTaskForm, setShowNewTaskForm] = useState(false);
  const [newTaskData, setNewTaskData] = useState({
    title: '',
    notes: '',
    when_date: '',
    due_date: '',
    area_id: areaId
  });

  // Helper function to get due date status
  const getDueDateStatus = (dueDate) => {
    if (!dueDate) return null;
    
    const due = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { status: 'overdue', text: 'Overdue' };
    if (diffDays === 0) return { status: 'today', text: 'Due today' };
    if (diffDays === 1) return { status: 'tomorrow', text: 'Due tomorrow' };
    return { status: 'future', text: `${diffDays} days` };
  };

  // Helper function to format when date
  const formatWhenDate = (whenDate) => {
    if (!whenDate) return null;
    const date = new Date(whenDate + 'T00:00:00');
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: '2-digit' 
    });
  };

  useEffect(() => {
    loadTasks();
    loadAreas();
  }, [areaId, refreshTrigger]);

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
      const response = await ApiService.get(`/api/areas/${areaId}/tasks`);
      
      if (response.success) {
        const taskGroups = response.data.task_groups || {};
        setTaskGroups(taskGroups);
        setListName(response.data.list_name || 'Area');
        setCurrentArea(response.data.current_area || null);
        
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

  const handleNewTaskSubmit = async (e) => {
    e.preventDefault();
    if (!newTaskData.title?.trim()) return;

    try {
      const taskData = {
        title: newTaskData.title.trim(),
        notes: newTaskData.notes || '',
        when_date: newTaskData.when_date || null,
        due_date: newTaskData.due_date || null,
        area_id: areaId
      };

      const response = await ApiService.post('/api/tasks', { task: taskData });
      
      if (response.success) {
        showNotification('Task created successfully!');
        setShowNewTaskForm(false);
        setNewTaskData({ title: '', notes: '', when_date: '', due_date: '', area_id: areaId });
        await loadTasks();
      } else {
        throw new Error(response.message || 'Failed to create task');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      console.error('Failed to create task:', err);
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

  const updateTask = async (taskId, taskData) => {
    try {
      const response = await ApiService.patch(`/api/tasks/${taskId}`, { task: taskData });
      if (response.success) {
        showNotification('Task updated!');
        await loadTasks();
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
    updateTask(editingTaskId, editFormData);
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100%',
        fontSize: '16px',
        color: '#86868b'
      }}>
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100%',
        fontSize: '16px',
        color: '#ff3b30'
      }}>
        Error: {error}
      </div>
    );
  }

  return (
    <div className="task-list-container">
      {/* Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* Content header */}
      <div className="content-header">
        <div>
          <h1 className="content-title">{listName}</h1>
          <p className="content-subtitle">
            {Object.values(taskGroups).flat().filter(task => !task.completed_at).length} active tasks
          </p>
        </div>
        <button
          onClick={() => setShowNewTaskForm(!showNewTaskForm)}
          className="btn btn-primary"
        >
          {showNewTaskForm ? 'Cancel' : 'New task'}
        </button>
      </div>

      {/* New Task Form */}
      {showNewTaskForm && (
        <div className="new-task-form">
          <form onSubmit={handleNewTaskSubmit}>
            <div className="form-group">
              <input
                type="text"
                placeholder="Task title..."
                value={newTaskData.title}
                onChange={(e) => setNewTaskData(prev => ({ ...prev, title: e.target.value }))}
                className="form-input"
                autoFocus
              />
            </div>
            
            <div className="form-group">
              <textarea
                placeholder="Notes (optional)..."
                value={newTaskData.notes}
                onChange={(e) => setNewTaskData(prev => ({ ...prev, notes: e.target.value }))}
                className="form-input"
                rows="3"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>When</label>
                <WhenDatePicker
                  value={newTaskData.when_date}
                  onChange={(value) => setNewTaskData(prev => ({ ...prev, when_date: value }))}
                />
              </div>

              <div className="form-group">
                <label>Due Date</label>
                <input
                  type="date"
                  value={newTaskData.due_date}
                  onChange={(e) => setNewTaskData(prev => ({ ...prev, due_date: e.target.value }))}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Add Task
              </button>
              <button
                type="button"
                onClick={() => setShowNewTaskForm(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Task Groups */}
      <div className="task-groups">
        {Object.keys(taskGroups).length === 0 ? (
          <div className="empty-state">
            <p>No tasks in this area yet.</p>
            <p>Click "New task" to add your first task.</p>
          </div>
        ) : (
          Object.entries(taskGroups).map(([groupName, tasks]) => (
            <div key={groupName} className="task-group">
              {tasks.map(task => (
                <div key={task.id} className={`task-item ${task.completed_at ? 'completed' : ''}`}>
                  {editingTaskId === task.id ? (
                    // Edit form
                    <form onSubmit={handleEditFormSubmit} className="task-edit-form">
                      <div className="form-group">
                        <input
                          type="text"
                          value={editFormData.title}
                          onChange={(e) => handleEditFormChange('title', e.target.value)}
                          className="form-input"
                          placeholder="Task title..."
                        />
                      </div>
                      
                      <div className="form-group">
                        <textarea
                          value={editFormData.notes}
                          onChange={(e) => handleEditFormChange('notes', e.target.value)}
                          className="form-input"
                          placeholder="Notes..."
                          rows="3"
                        />
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label>When</label>
                          <WhenDatePicker
                            value={editFormData.when_date}
                            onChange={(value) => handleEditFormChange('when_date', value)}
                          />
                        </div>

                        <div className="form-group">
                          <label>Due Date</label>
                          <input
                            type="date"
                            value={editFormData.due_date}
                            onChange={(e) => handleEditFormChange('due_date', e.target.value)}
                            className="form-input"
                          />
                        </div>

                        <div className="form-group">
                          <label>Area</label>
                          <select
                            value={editFormData.area_id}
                            onChange={(e) => handleEditFormChange('area_id', e.target.value)}
                            className="form-input"
                          >
                            <option value="">No Area</option>
                            {areas.map(area => (
                              <option key={area.id} value={area.id}>{area.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="form-actions">
                        <button type="submit" className="btn btn-primary btn-sm">
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={cancelEditing}
                          className="btn btn-secondary btn-sm"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          className="btn btn-danger btn-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </form>
                  ) : (
                    // Task display
                    <>
                      <div 
                        className="task-checkbox"
                        onClick={() => task.completed_at ? incompleteTask(task.id) : completeTask(task.id)}
                      >
                      </div>
                      
                      <div 
                        className="task-content"
                        onClick={() => startEditingTask(task)}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="task-main">
                          <div className="task-title">{task.title}</div>
                          {task.notes && (
                            <div className="task-notes">{task.notes}</div>
                          )}
                          {task.when_date && (
                            <div className="task-meta">
                              <span 
                                className="task-when-date"
                                style={{
                                  color: '#007aff',
                                  fontSize: '12px',
                                  fontWeight: '500'
                                }}
                              >
                                {formatWhenDate(task.when_date)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {task.due_date && !task.completed_at && (
                        <div className="due-date-flag">
                          🚩
                          <span className={`due-date-text ${getDueDateStatus(task.due_date)?.status || ''}`}>
                            {getDueDateStatus(task.due_date)?.text}
                          </span>
                        </div>
                      )}
                    </>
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

// Main App component
const App = ({ user, csrfToken }) => {
  // Initialize currentPage based on current URL path
  const getInitialPage = () => {
    const path = window.location.pathname;
    if (path === '/' || path === '/today') return 'today';
    if (path === '/upcoming') return 'upcoming';
    if (path === '/anytime') return 'anytime';
    if (path === '/someday') return 'someday';
    if (path === '/completed' || path === '/logbook') return 'completed';
    if (path === '/trash') return 'trash';
    if (path.startsWith('/areas/')) {
      const areaId = path.split('/areas/')[1];
      return `area-${areaId}`;
    }
    return 'today'; // fallback
  };

  const [currentPage, setCurrentPage] = useState(getInitialPage());
  const [counts, setCounts] = useState({});
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Handle browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPage(getInitialPage());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleCountsUpdate = (newCounts) => {
    setCounts(newCounts);
  };

  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Update URL when page changes
  const handleNavigate = (page) => {
    setCurrentPage(page);
    
    // Update browser URL
    let newPath = '/';
    if (page === 'today') newPath = '/today';
    else if (page === 'upcoming') newPath = '/upcoming';
    else if (page === 'anytime') newPath = '/anytime';
    else if (page === 'someday') newPath = '/someday';
    else if (page === 'completed') newPath = '/completed';
    else if (page === 'trash') newPath = '/trash';
    else if (page.startsWith('area-')) {
      const areaId = page.replace('area-', '');
      newPath = `/areas/${areaId}`;
    }
    
    window.history.pushState({}, '', newPath);
  };

  // Check if current page is an area
  const isAreaPage = currentPage.startsWith('area-');
  const areaId = isAreaPage ? currentPage.replace('area-', '') : null;

  return (
    <div className="app-container">
      <Sidebar 
        user={user} 
        currentPage={currentPage} 
        onNavigate={(page) => handleNavigate(page)} 
        counts={counts} 
        onRefresh={triggerRefresh}
      />
      
      <main className="main-content">
        {isAreaPage ? (
          <AreaPage 
            areaId={areaId} 
            user={user} 
            csrfToken={csrfToken} 
            onNavigate={(page) => handleNavigate(page)} 
            onCountsUpdate={handleCountsUpdate}
            refreshTrigger={refreshTrigger}
          />
        ) : currentPage === 'completed' ? (
          <LogbookPage 
            user={user} 
            csrfToken={csrfToken} 
            onNavigate={(page) => handleNavigate(page)} 
            onCountsUpdate={handleCountsUpdate}
            refreshTrigger={refreshTrigger}
          />
        ) : (
          <TaskListPage 
            listType={currentPage} 
            user={user} 
            csrfToken={csrfToken}
            onNavigate={(page) => handleNavigate(page)}
            onCountsUpdate={handleCountsUpdate}
            refreshTrigger={refreshTrigger}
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