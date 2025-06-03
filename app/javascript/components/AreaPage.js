import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAppState } from '../contexts/AppStateContext';
import { useNotification } from '../contexts/NotificationContext';
import { ApiService } from '../services/ApiService';
import TaskList from './TaskList';

const AreaPage = () => {
  const { areaId } = useParams();
  const { setCounts, setLoading, loading } = useAppState();
  const { showError, showSuccess } = useNotification();
  const [areaData, setAreaData] = useState(null);
  const [taskGroups, setTaskGroups] = useState({});

  useEffect(() => {
    loadAreaTasks();
  }, [areaId]);

  const loadAreaTasks = async () => {
    setLoading(true);
    try {
      const response = await ApiService.getAreaTasks(areaId);
      if (response.success) {
        setTaskGroups(response.data.task_groups);
        setCounts(response.data.counts);
        setAreaData({
          listName: response.data.list_name,
          currentArea: response.data.current_area,
          areas: response.data.areas
        });
      }
    } catch (error) {
      showError('Failed to load area tasks');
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
        await loadAreaTasks();
      }
    } catch (error) {
      showError(error.message || `Failed to ${action} task`);
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      // Set the area_id for new tasks in this area
      const taskWithArea = { ...taskData, area_id: areaId };
      const response = await ApiService.createTask(taskWithArea);
      if (response.success) {
        showSuccess(response.message);
        if (response.data?.counts) {
          setCounts(response.data.counts);
        }
        // Reload tasks to get updated data
        await loadAreaTasks();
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

  const handleUpdateTaskArea = async (taskId, newAreaId) => {
    try {
      const response = await ApiService.updateTaskArea(taskId, newAreaId);
      if (response.success) {
        showSuccess(response.message);
        if (response.data?.counts) {
          setCounts(response.data.counts);
        }
        // Reload tasks to get updated data
        await loadAreaTasks();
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

  if (!areaData) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100%',
        fontSize: '16px',
        color: '#86868b'
      }}>
        Area not found
      </div>
    );
  }

  return (
    <>
      {/* Content header */}
      <div className="content-header">
        <h1 className="content-title">{areaData.listName}</h1>
        <p className="content-subtitle">
          {Object.values(taskGroups).flat().length} task{Object.values(taskGroups).flat().length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Task List */}
      <TaskList
        taskGroups={taskGroups}
        listName={areaData.listName}
        areas={areaData.areas}
        currentArea={areaData.currentArea}
        onTaskAction={handleTaskAction}
        onCreateTask={handleCreateTask}
        onUpdatePositions={handleUpdatePositions}
        onUpdateTaskArea={handleUpdateTaskArea}
        listType="area"
      />
    </>
  );
};

export default AreaPage; 