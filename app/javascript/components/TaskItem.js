import React, { useState, useRef, useEffect, useCallback } from 'react';
import WhenDatePicker from './WhenDatePicker';
import Checklist from './Checklist';

const TaskItem = ({
  task,
  index,
  listName,
  areas,
  currentArea,
  onUpdate,
  onComplete,
  onDelete,
  onRestore,
  onDragStart,
  onDragEnd,
  onAreaChange,
  csrfToken,
  isDraggable = true
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: task.title || '',
    notes: task.notes || '',
    when_date: task.when_date || '',
    due_date: task.due_date || '',
    area_id: task.area_id || ''
  });
  const [checklistItems, setChecklistItems] = useState(task.checklist_items || []);
  const [isDragging, setIsDragging] = useState(false);
  
  const titleInputRef = useRef(null);
  const taskItemRef = useRef(null);

  // Focus title input when editing starts
  useEffect(() => {
    if (isEditing && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditing]);

  const handleEditToggle = () => {
    if (listName === 'Trash') return; // No editing in trash
    
    setIsEditing(!isEditing);
    if (!isEditing) {
      // Reset edit data when starting to edit
      setEditData({
        title: task.title || '',
        notes: task.notes || '',
        when_date: task.when_date || '',
        due_date: task.due_date || '',
        area_id: task.area_id || ''
      });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editData.title.trim()) return;

    // Prepare checklist items for Rails nested attributes format
    const checklistItemsAttributes = checklistItems.map((item, index) => ({
      id: item.id && !item._isNew ? item.id : undefined,
      content: item.content,
      completed: item.completed,
      position: item.position !== undefined ? item.position : index,
      _destroy: item._destroy || false
    })).filter(item => item.content.trim() || item.id); // Only include items with content or existing IDs

    const updateData = {
      ...editData,
      checklist_items_attributes: checklistItemsAttributes
    };

    await onUpdate(task.id, updateData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({
      title: task.title || '',
      notes: task.notes || '',
      when_date: task.when_date || '',
      due_date: task.due_date || '',
      area_id: task.area_id || ''
    });
    setChecklistItems(task.checklist_items || []);
  };

  const handleInputChange = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  // Memoize the when date change handler to prevent infinite re-renders
  const handleWhenDateChange = useCallback((date) => {
    handleInputChange('when_date', date);
  }, []);

  const handleCheckboxClick = (e) => {
    e.stopPropagation();
    onComplete(task.id, !task.completed);
  };

  const handleDragStart = (e) => {
    if (!isDraggable) return;
    
    setIsDragging(true);
    onDragStart(task, currentArea?.name);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id.toString());
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    onDragEnd();
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const today = new Date();
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getDueDateStatus = () => {
    if (!task.due_date) return null;
    
    const dueDate = new Date(task.due_date);
    const today = new Date();
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { status: 'overdue', text: 'Overdue' };
    if (diffDays === 0) return { status: 'today', text: 'Due today' };
    if (diffDays === 1) return { status: 'tomorrow', text: 'Due tomorrow' };
    return { status: 'future', text: `Due ${formatDate(task.due_date)}` };
  };

  const dueDateStatus = getDueDateStatus();

  if (isEditing) {
    return (
      <div 
        className="task-item editing"
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px',
          padding: '16px 40px',
          borderBottom: '1px solid #f0f0f0',
          backgroundColor: '#fafafa'
        }}
      >
        <div style={{ flex: 1 }}>
          <form onSubmit={handleSave}>
            {/* Title */}
            <div style={{ marginBottom: '12px' }}>
              <input
                ref={titleInputRef}
                type="text"
                value={editData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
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
              />
            </div>

            {/* Notes */}
            <div style={{ marginBottom: '12px' }}>
              <textarea
                value={editData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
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

            {/* When Date */}
            <div style={{ marginBottom: '12px' }}>
              <WhenDatePicker
                value={editData.when_date}
                onChange={handleWhenDateChange}
                variant="regular"
                helpText="When do you plan to work on this?"
              />
            </div>

            {/* Area and Due Date */}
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
                  Area
                </label>
                <select
                  value={editData.area_id}
                  onChange={(e) => handleInputChange('area_id', e.target.value)}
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
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </select>
                <small style={{ 
                  color: '#86868b', 
                  fontSize: '12px', 
                  marginTop: '4px', 
                  display: 'block' 
                }}>
                  Which area of your life does this belong to?
                </small>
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
                  value={editData.due_date}
                  onChange={(e) => handleInputChange('due_date', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d1d6',
                    borderRadius: '6px',
                    fontSize: '16px'
                  }}
                />
                <small style={{ 
                  color: '#86868b', 
                  fontSize: '12px', 
                  marginTop: '4px', 
                  display: 'block' 
                }}>
                  When does this need to be done?
                </small>
              </div>
            </div>

            {/* Checklist */}
            <div style={{ marginBottom: '12px' }}>
              <Checklist
                taskId={task.id}
                initialItems={checklistItems}
                onChange={setChecklistItems}
              />
            </div>

            {/* Action buttons */}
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
                onClick={handleCancel}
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
              <button
                type="button"
                onClick={() => onDelete(task.id)}
                style={{
                  padding: '12px 24px',
                  fontSize: '16px',
                  fontWeight: '500',
                  marginLeft: 'auto',
                  backgroundColor: '#ff3b30',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                🗑️ Delete
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={taskItemRef}
      className={`task-item ${task.completed ? 'completed' : ''} ${task.trashed ? 'trashed' : ''}`}
      data-task-id={task.id}
      data-position={index}
      draggable={isDraggable && listName !== 'Trash'}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '8px',
        padding: '16px 40px',
        borderBottom: '1px solid #f0f0f0',
        opacity: isDragging ? 0.5 : 1,
        cursor: isDraggable && listName !== 'Trash' ? 'grab' : 'default',
        backgroundColor: task.trashed ? '#f9f9fb' : 'white'
      }}
    >
      {/* Drag handle */}
      {isDraggable && listName !== 'Trash' && listName !== 'Completed' && (
        <div 
          style={{
            marginRight: '8px',
            color: '#d1d1d6',
            cursor: 'grab',
            userSelect: 'none',
            fontSize: '10px'
          }}
        >
          ⋮⋮
        </div>
      )}

      {/* Checkbox */}
      <div
        className={`task-checkbox ${task.completed ? 'completed' : ''} ${task.trashed ? 'trashed' : ''}`}
        onClick={handleCheckboxClick}
        style={{
          width: '20px',
          height: '20px',
          border: task.trashed ? 'none' : '1px solid #d1d1d6',
          borderRadius: '50%',
          marginRight: '12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: task.trashed ? '12px' : '12px',
          backgroundColor: task.trashed ? '#ff3b30' : (task.completed ? '#007aff' : 'white'),
          borderColor: task.trashed ? '#ff3b30' : (task.completed ? '#007aff' : '#d1d1d6'),
          color: task.trashed || task.completed ? 'white' : 'transparent'
        }}
      >
        {task.trashed ? '🗑️' : (task.completed ? '✓' : '')}
      </div>

      {/* Task content */}
      <div
        className="task-content"
        onClick={handleEditToggle}
        style={{
          flex: 1,
          cursor: listName === 'Trash' ? 'default' : 'pointer',
          minWidth: 0
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 
                style={{
                  margin: 0,
                  fontSize: '16px',
                  fontWeight: '400',
                  color: task.completed ? '#86868b' : '#1d1d1f',
                  textDecoration: task.completed ? 'line-through' : 'none'
                }}
              >
                {task.title}
              </h3>
              {task.notes && (
                <span style={{ color: '#86868b', fontSize: '12px' }}>📄</span>
              )}
              {task.checklist_items && task.checklist_items.length > 0 && (
                <span style={{ color: '#86868b', fontSize: '12px' }}>☑️</span>
              )}
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
              {task.when_date && listName !== 'Today' && (
                <span 
                  style={{
                    fontSize: '12px',
                    color: task.when_date === new Date().toISOString().split('T')[0] ? '#ff9500' : '#86868b',
                    fontWeight: task.when_date === new Date().toISOString().split('T')[0] ? '500' : '400'
                  }}
                >
                  {formatDate(task.when_date)}
                </span>
              )}
              
              {listName === 'Completed' && task.completed_at && (
                <span style={{ fontSize: '12px', color: '#86868b' }}>
                  Completed {formatDate(task.completed_at)}
                </span>
              )}
              
              {listName === 'Trash' && task.trashed_at && (
                <span style={{ fontSize: '12px', color: '#86868b' }}>
                  Deleted {formatDate(task.trashed_at)}
                </span>
              )}

              {task.area && !currentArea && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#86868b' }}>
                  <span style={{ color: task.area.color, fontSize: '8px' }}>●</span>
                  {task.area.name}
                </span>
              )}
            </div>
          </div>

          {/* Due date flag */}
          {dueDateStatus && listName !== 'Completed' && listName !== 'Trash' && (
            <div 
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
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div 
        className="task-actions"
        style={{
          marginLeft: 'auto',
          opacity: 0,
          transition: 'opacity 0.2s ease',
          display: 'flex',
          gap: '8px'
        }}
      >
        {listName === 'Trash' ? (
          <button
            onClick={() => onRestore(task.id)}
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              color: '#34c759',
              textDecoration: 'none',
              borderRadius: '4px',
              backgroundColor: 'rgba(52, 199, 89, 0.1)',
              fontWeight: '500',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            ↶ Restore
          </button>
        ) : (
          <button
            onClick={() => onDelete(task.id)}
            style={{
              padding: '4px 8px',
              fontSize: '12px',
              color: '#ff3b30',
              textDecoration: 'none',
              borderRadius: '4px',
              backgroundColor: 'rgba(255, 59, 48, 0.1)',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            🗑️ Trash
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskItem; 