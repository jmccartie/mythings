import React, { useState, useEffect, useRef } from 'react';
import TaskItem from './TaskItem';
import EmptyState from './EmptyState';

const TaskList = ({ 
  initialTaskGroups, 
  listName, 
  areas, 
  currentArea = null,
  csrfToken 
}) => {
  const [taskGroups, setTaskGroups] = useState(initialTaskGroups || {});
  const [draggedTask, setDraggedTask] = useState(null);
  const [draggedFromArea, setDraggedFromArea] = useState(null);
  const [showRemoveDropZone, setShowRemoveDropZone] = useState(false);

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
      
      // Update task area
      handleTaskAreaChange(draggedTask.id, areaId);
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
  }, [draggedTask]);

  const handleTaskUpdate = async (taskId, updates) => {
    try {
      const url = `/tasks/${taskId}`;
      
      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({ task: updates })
      });

      if (response.ok) {
        // Update local state
        const updatedTaskGroups = { ...taskGroups };
        Object.keys(updatedTaskGroups).forEach(areaName => {
          updatedTaskGroups[areaName] = updatedTaskGroups[areaName].map(task => 
            task.id === taskId ? { ...task, ...updates } : task
          );
        });
        setTaskGroups(updatedTaskGroups);
      } else {
        throw new Error('Failed to update task');
      }
    } catch (error) {
      console.error('Error updating task:', error);
      // Reload page on error to ensure consistency
      window.location.reload();
    }
  };

  const handleTaskAreaChange = async (taskId, areaId) => {
    try {
      const response = await fetch(`/tasks/${taskId}/update_area`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({ area_id: areaId })
      });

      if (response.ok) {
        // Find the task and its current area
        let taskToMove = null;
        let currentAreaName = null;
        
        Object.keys(taskGroups).forEach(areaName => {
          const taskIndex = taskGroups[areaName].findIndex(task => task.id === taskId);
          if (taskIndex !== -1) {
            taskToMove = taskGroups[areaName][taskIndex];
            currentAreaName = areaName;
          }
        });

        if (taskToMove) {
          // Find the target area name
          const targetArea = areas.find(area => area.id.toString() === areaId);
          const targetAreaName = targetArea ? targetArea.name : null;

          // Update task with new area info
          const updatedTask = {
            ...taskToMove,
            area_id: areaId ? parseInt(areaId) : null,
            area: targetArea ? {
              id: targetArea.id,
              name: targetArea.name,
              color: targetArea.color
            } : null
          };

          // Remove task from current area and add to target area
          const updatedTaskGroups = { ...taskGroups };
          
          // Remove from current area
          if (currentAreaName !== null) {
            updatedTaskGroups[currentAreaName] = updatedTaskGroups[currentAreaName].filter(
              task => task.id !== taskId
            );
            // Remove empty area groups
            if (updatedTaskGroups[currentAreaName].length === 0) {
              delete updatedTaskGroups[currentAreaName];
            }
          }

          // Add to target area
          if (targetAreaName) {
            if (!updatedTaskGroups[targetAreaName]) {
              updatedTaskGroups[targetAreaName] = [];
            }
            updatedTaskGroups[targetAreaName].push(updatedTask);
          } else {
            // No area (null area)
            const nullKey = 'null';
            if (!updatedTaskGroups[nullKey]) {
              updatedTaskGroups[nullKey] = [];
            }
            updatedTaskGroups[nullKey].push(updatedTask);
          }

          setTaskGroups(updatedTaskGroups);
          showNotification('Task moved successfully!', 'success');
        }
      } else {
        throw new Error('Failed to update task area');
      }
    } catch (error) {
      console.error('Error updating task area:', error);
      showNotification('Error moving task. Please try again.', 'error');
    }
  };

  const showNotification = (message, type = 'success') => {
    // Remove any existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
      existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 16px 20px;
      border-radius: 8px;
      color: white;
      font-weight: 500;
      font-size: 14px;
      z-index: 10000;
      max-width: 400px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      transform: translateX(100%);
      transition: transform 0.3s ease;
      ${type === 'success' ? 'background-color: #34c759;' : 'background-color: #ff3b30;'}
    `;
    notification.textContent = message;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
      notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove();
        }
      }, 300);
    }, 4000);
  };

  const handleTaskComplete = async (taskId, completed) => {
    try {
      const endpoint = completed ? `/tasks/${taskId}/complete` : `/tasks/${taskId}/incomplete`;
      const response = await fetch(endpoint, {
        method: 'PATCH',
        headers: {
          'X-CSRF-Token': csrfToken
        }
      });

      if (response.ok) {
        // For completion, we might want to remove from current view or update state
        if (listName === 'Completed' && !completed) {
          // Remove from completed view
          const updatedTaskGroups = { ...taskGroups };
          Object.keys(updatedTaskGroups).forEach(areaName => {
            updatedTaskGroups[areaName] = updatedTaskGroups[areaName].filter(task => task.id !== taskId);
          });
          setTaskGroups(updatedTaskGroups);
        } else if (listName !== 'Completed' && completed) {
          // Remove from active views when completed
          const updatedTaskGroups = { ...taskGroups };
          Object.keys(updatedTaskGroups).forEach(areaName => {
            updatedTaskGroups[areaName] = updatedTaskGroups[areaName].filter(task => task.id !== taskId);
          });
          setTaskGroups(updatedTaskGroups);
        }
      }
    } catch (error) {
      console.error('Error updating task completion:', error);
      window.location.reload();
    }
  };

  const handleTaskDelete = async (taskId) => {
    try {
      const response = await fetch(`/tasks/${taskId}/move_to_trash`, {
        method: 'DELETE',
        headers: {
          'X-CSRF-Token': csrfToken
        }
      });

      if (response.ok) {
        // Remove from current view
        const updatedTaskGroups = { ...taskGroups };
        Object.keys(updatedTaskGroups).forEach(areaName => {
          updatedTaskGroups[areaName] = updatedTaskGroups[areaName].filter(task => task.id !== taskId);
        });
        setTaskGroups(updatedTaskGroups);
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      window.location.reload();
    }
  };

  const handleTaskRestore = async (taskId) => {
    try {
      const response = await fetch(`/tasks/${taskId}/restore`, {
        method: 'PATCH',
        headers: {
          'X-CSRF-Token': csrfToken
        }
      });

      if (response.ok) {
        // Remove from trash view
        const updatedTaskGroups = { ...taskGroups };
        Object.keys(updatedTaskGroups).forEach(areaName => {
          updatedTaskGroups[areaName] = updatedTaskGroups[areaName].filter(task => task.id !== taskId);
        });
        setTaskGroups(updatedTaskGroups);
      }
    } catch (error) {
      console.error('Error restoring task:', error);
      window.location.reload();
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
    try {
      const response = await fetch(`/tasks/${taskId}/update_area`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({ area_id: newAreaId })
      });

      if (response.ok) {
        // Reload to show updated grouping
        window.location.reload();
      }
    } catch (error) {
      console.error('Error updating task area:', error);
      window.location.reload();
    }
  };

  const handleRemoveFromArea = () => {
    if (draggedTask) {
      handleAreaChange(draggedTask.id, null);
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
                csrfToken={csrfToken}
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