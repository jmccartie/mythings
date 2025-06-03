import React, { useEffect, useState } from 'react';
import { useAppState } from '../contexts/AppStateContext';
import { useNotification } from '../contexts/NotificationContext';
import { ApiService } from '../services/ApiService';
import TaskList from './TaskList';

const TaskListPage = ({ listType }) => {
  const { tasks, setTasks, setCounts, setLoading, loading } = useAppState();
  const { showError, showSuccess } = useNotification();
  const [listData, setListData] = useState(null);

  useEffect(() => {
    loadTasks();
  }, [listType]);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const response = await ApiService.getTasks(listType);
      if (response.success) {
        setTasks(listType, response.data.task_groups);
        setCounts(response.data.counts);
        setListData({
          listName: response.data.list_name,
          areas: response.data.areas
        });
      }
    } catch (error) {
      showError(`Failed to load ${listType} tasks`);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskAction = async (action, taskId, data = {}) => {
    try {
      let response;
      
      switch (action) {
        case 'complete':
          response = await ApiService.completeTask(taskId);
          break;
        case 'incomplete':
          response = await ApiService.incompleteTask(taskId);
          break;
        case 'trash':
          response = await ApiService.moveTaskToTrash(taskId);
          break;
        case 'restore':
          response = await ApiService.restoreTask(taskId);
          break;
        case 'update':
          response = await ApiService.updateTask(taskId, data);
          break;
        case 'delete':
          response = await ApiService.deleteTask(taskId);
          break;
        default:
          throw new Error(`Unknown action: ${action}`);
      }

      if (response.success) {
        showSuccess(response.message);
        if (response.data?.counts) {
          setCounts(response.data.counts);
        }
        // Reload tasks to get updated data
        await loadTasks();
      }
    } catch (error) {
      showError(error.message || `Failed to ${action} task`);
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      const response = await ApiService.createTask(taskData);
      if (response.success) {
        showSuccess(response.message);
        if (response.data?.counts) {
          setCounts(response.data.counts);
        }
        // Reload tasks to get updated data
        await loadTasks();
        return response.data.task;
      }
    } catch (error) {
      showError(error.message || 'Failed to create task');
      throw error;
    }
  };

  const handleUpdatePositions = async (positions) => {
    try {
      const response = await ApiService.updateTaskPositions(positions);
      if (response.success) {
        showSuccess(response.message);
      }
    } catch (error) {
      showError('Failed to update task positions');
    }
  };

  const handleUpdateTaskArea = async (taskId, areaId) => {
    try {
      const response = await ApiService.updateTaskArea(taskId, areaId);
      if (response.success) {
        showSuccess(response.message);
        if (response.data?.counts) {
          setCounts(response.data.counts);
        }
        // Reload tasks to get updated data
        await loadTasks();
      }
    } catch (error) {
      showError('Failed to update task area');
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

  if (!listData) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100%',
        fontSize: '16px',
        color: '#86868b'
      }}>
        No data available
      </div>
    );
  }

  const currentTasks = tasks[listType] || {};

  return (
    <>
      {/* Content header */}
      <div className="content-header">
        <h1 className="content-title">{listData.listName}</h1>
        <p className="content-subtitle">
          {Object.values(currentTasks).flat().length} task{Object.values(currentTasks).flat().length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Task List */}
      <TaskList
        taskGroups={currentTasks}
        listName={listData.listName}
        areas={listData.areas}
        onTaskAction={handleTaskAction}
        onCreateTask={handleCreateTask}
        onUpdatePositions={handleUpdatePositions}
        onUpdateTaskArea={handleUpdateTaskArea}
        listType={listType}
      />
    </>
  );
};

export default TaskListPage; 