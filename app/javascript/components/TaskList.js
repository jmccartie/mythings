import React, { useState, useEffect, useRef } from 'react';
import TaskItem from './TaskItem';
import EmptyState from './EmptyState';

const TaskList = ({ 
  taskGroups: initialTaskGroups, 
  listName, 
  areas, 
  currentArea = null,
  onTaskAction,
  onCreateTask,
  onUpdatePositions,
  onUpdateTaskArea,
  listType
}) => {
  const [taskGroups, setTaskGroups] = useState(initialTaskGroups || {});
  const [draggedTask, setDraggedTask] = useState(null);
  const [draggedFromArea, setDraggedFromArea] = useState(null);
  const [showRemoveDropZone, setShowRemoveDropZone] = useState(false);

  // Update local state when props change
  useEffect(() => {
    setTaskGroups(initialTaskGroups || {});
  }, [initialTaskGroups]);

  // Flatten all tasks for easier manipulation
  const allTasks = Object.values(taskGroups).flat();
  const hasAnyTasks = allTasks.length > 0;
  const hasAreaGroups = Object.keys(taskGroups).some(key => key !== null && key !== 'null');

  // Set up task-to-area drag and drop functionality
  useEffect(() => {
    const setupTaskToAreaDragDrop = () => {
      const areaDropTargets = document.querySelectorAll('.area-drop-target');
      
      // Add drop event listeners to area targets
      areaDropTargets.forEach(target => {
        // Remove existing listeners to avoid duplicates
        target.removeEventListener('dragover', handleAreaDragOver);
        target.removeEventListener('dragleave', handleAreaDragLeave);
        target.removeEventListener('drop', handleAreaDrop);
        
        // Add new listeners
        target.addEventListener('dragover', handleAreaDragOver);
        target.addEventListener('dragleave', handleAreaDragLeave);
        target.addEventListener('drop', handleAreaDrop);
      });
    };

    const handleAreaDragOver = (e) => {
      // Only handle task drags (not area reordering)
      if (!draggedTask) return;
      
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      e.currentTarget.style.backgroundColor = 'rgba(0, 122, 255, 0.2)';
    };

    const handleAreaDragLeave = (e) => {
      if (draggedTask) {
        e.currentTarget.style.backgroundColor = 'rgba(0, 122, 255, 0.1)';
      }
    };

    const handleAreaDrop = (e) => {
      // Only handle task drags (not area reordering)
      if (!draggedTask) return;
      
      e.preventDefault();
      e.stopPropagation();
      
      const areaId = e.currentTarget.dataset.areaId;
      
      // Reset visual feedback
      e.currentTarget.style.backgroundColor = '';
      e.currentTarget.style.borderLeft = '';
      
      // Update task area using parent handler
      if (onUpdateTaskArea) {
        onUpdateTaskArea(draggedTask.id, areaId);
      }
    };

    setupTaskToAreaDragDrop();

    // Re-setup when areas change (e.g., page navigation)
    const observer = new MutationObserver(() => {
      setupTaskToAreaDragDrop();
    });

    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
      observer.observe(sidebar, { childList: true, subtree: true });
    }

    return () => {
      observer.disconnect();
      // Clean up event listeners
      const areaDropTargets = document.querySelectorAll('.area-drop-target');
      areaDropTargets.forEach(target => {
        target.removeEventListener('dragover', handleAreaDragOver);
        target.removeEventListener('dragleave', handleAreaDragLeave);
        target.removeEventListener('drop', handleAreaDrop);
      });
    };
  }, [draggedTask, onUpdateTaskArea]);

  const handleTaskUpdate = async (taskId, updates) => {
    if (onTaskAction) {
      await onTaskAction('update', taskId, updates);
    }
  };

  const handleTaskAreaChange = async (taskId, areaId) => {
    if (onUpdateTaskArea) {
      await onUpdateTaskArea(taskId, areaId);
    }
  };

  const handleTaskComplete = async (taskId, completed) => {
    if (onTaskAction) {
      await onTaskAction(completed ? 'incomplete' : 'complete', taskId);
    }
  };

  const handleTaskDelete = async (taskId) => {
    if (onTaskAction) {
      await onTaskAction('trash', taskId);
    }
  };

  const handleTaskRestore = async (taskId) => {
    if (onTaskAction) {
      await onTaskAction('restore', taskId);
    }
  };

  const handleTaskDragStart = (task, fromArea) => {
    setDraggedTask(task);
    setDraggedFromArea(fromArea);
    setShowRemoveDropZone(!!fromArea); // Only show remove zone if task has an area
    
    // Add visual feedback to area drop targets
    const areaDropTargets = document.querySelectorAll('.area-drop-target');
    areaDropTargets.forEach(target => {
      target.style.backgroundColor = 'rgba(0, 122, 255, 0.1)';
      target.style.borderLeft = '3px solid #007aff';
    });
  };

  const handleTaskDragEnd = () => {
    setDraggedTask(null);
    setDraggedFromArea(null);
    setShowRemoveDropZone(false);
    
    // Remove visual feedback from area drop targets
    const areaDropTargets = document.querySelectorAll('.area-drop-target');
    areaDropTargets.forEach(target => {
      target.style.backgroundColor = '';
      target.style.borderLeft = '';
    });
  };

  const handleAreaChange = async (taskId, newAreaId) => {
    if (onUpdateTaskArea) {
      await onUpdateTaskArea(taskId, newAreaId);
    }
  };

  const handleRemoveFromArea = () => {
    if (draggedTask && onUpdateTaskArea) {
      onUpdateTaskArea(draggedTask.id, null);
    }
  };

  if (!hasAnyTasks) {
    return <EmptyState listName={listName} currentArea={currentArea} />;
  }

  return (
    <div className="task-list">
      {/* Remove from area drop zone */}
      {showRemoveDropZone && hasAreaGroups && (
        <div 
          className="remove-area-drop-zone"
          style={{
            height: showRemoveDropZone ? '60px' : '20px',
            marginBottom: '8px',
            opacity: showRemoveDropZone ? 1 : 0,
            background: showRemoveDropZone ? 'linear-gradient(135deg, rgba(255, 149, 0, 0.1), rgba(255, 149, 0, 0.2))' : '',
            border: showRemoveDropZone ? '2px dashed #ff9500' : '',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            color: '#ff9500',
            fontWeight: '600',
            transition: 'all 0.3s ease',
            animation: showRemoveDropZone ? 'pulse-orange 1.5s infinite' : ''
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleRemoveFromArea();
          }}
        >
          {showRemoveDropZone && '📤 Drop here to remove from area'}
        </div>
      )}

      {/* Task groups */}
      {Object.entries(taskGroups).map(([areaName, tasks]) => {
        if (tasks.length === 0) return null;
        
        // Handle both null and "null" string keys for tasks without areas
        const area = areaName && areaName !== 'null' && areaName !== 'undefined' ? 
          areas.find(a => a.name === areaName) : null;
        
        return (
          <div key={areaName || 'no-area'}>
            {/* Area header */}
            {area && (
              <div 
                className="area-group-header"
                style={{
                  padding: '16px 40px 8px',
                  borderBottom: '1px solid #f5f5f7',
                  backgroundColor: '#fafafa',
                  position: 'sticky',
                  top: 0,
                  zIndex: 5
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: area.color, fontSize: '14px' }}>●</span>
                  <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#1d1d1f', margin: 0 }}>
                    {area.name}
                  </h3>
                  <span style={{ color: '#86868b', fontSize: '12px', marginLeft: '8px' }}>
                    {tasks.length} task{tasks.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            )}

            {/* Tasks */}
            {tasks.map((task, index) => (
              <TaskItem
                key={task.id}
                task={task}
                index={index}
                listName={listName}
                areas={areas}
                currentArea={area}
                onUpdate={handleTaskUpdate}
                onComplete={handleTaskComplete}
                onDelete={handleTaskDelete}
                onRestore={handleTaskRestore}
                onDragStart={handleTaskDragStart}
                onDragEnd={handleTaskDragEnd}
                onAreaChange={handleAreaChange}
                isDraggable={listName !== 'Completed'}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
};

export default TaskList; 