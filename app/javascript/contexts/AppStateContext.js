import React, { createContext, useContext, useReducer, useCallback } from 'react';

const AppStateContext = createContext();

const initialState = {
  user: null,
  tasks: {},
  areas: [],
  counts: {
    today: 0,
    upcoming: 0,
    anytime: 0,
    someday: 0,
    overdue: 0,
    completed: 0,
    trash: 0,
    recurring_tasks: 0
  },
  loading: false,
  error: null
};

function appStateReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    
    case 'SET_USER':
      return { ...state, user: action.payload };
    
    case 'SET_TASKS':
      return { 
        ...state, 
        tasks: { ...state.tasks, [action.listType]: action.payload },
        loading: false 
      };
    
    case 'SET_AREAS':
      return { ...state, areas: action.payload };
    
    case 'SET_COUNTS':
      return { ...state, counts: { ...state.counts, ...action.payload } };
    
    case 'ADD_TASK':
      const currentTasks = state.tasks[action.listType] || {};
      const areaKey = action.task.area ? action.task.area.name : 'null';
      const currentAreaTasks = currentTasks[areaKey] || [];
      
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [action.listType]: {
            ...currentTasks,
            [areaKey]: [...currentAreaTasks, action.task]
          }
        }
      };
    
    case 'UPDATE_TASK':
      const updatedTasks = { ...state.tasks };
      
      // Update task in all lists where it might exist
      Object.keys(updatedTasks).forEach(listType => {
        const taskGroups = updatedTasks[listType];
        if (taskGroups) {
          Object.keys(taskGroups).forEach(areaKey => {
            const tasks = taskGroups[areaKey];
            const taskIndex = tasks.findIndex(t => t.id === action.task.id);
            if (taskIndex !== -1) {
              tasks[taskIndex] = action.task;
            }
          });
        }
      });
      
      return { ...state, tasks: updatedTasks };
    
    case 'REMOVE_TASK':
      const filteredTasks = { ...state.tasks };
      
      // Remove task from all lists
      Object.keys(filteredTasks).forEach(listType => {
        const taskGroups = filteredTasks[listType];
        if (taskGroups) {
          Object.keys(taskGroups).forEach(areaKey => {
            taskGroups[areaKey] = taskGroups[areaKey].filter(t => t.id !== action.taskId);
          });
        }
      });
      
      return { ...state, tasks: filteredTasks };
    
    case 'ADD_AREA':
      return { ...state, areas: [...state.areas, action.area] };
    
    case 'UPDATE_AREA':
      return {
        ...state,
        areas: state.areas.map(area => 
          area.id === action.area.id ? action.area : area
        )
      };
    
    case 'REMOVE_AREA':
      return {
        ...state,
        areas: state.areas.filter(area => area.id !== action.areaId)
      };
    
    case 'REORDER_AREAS':
      return { ...state, areas: action.areas };
    
    default:
      return state;
  }
}

export const AppStateProvider = ({ children, user }) => {
  const [state, dispatch] = useReducer(appStateReducer, {
    ...initialState,
    user
  });

  const setLoading = useCallback((loading) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, []);

  const setError = useCallback((error) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  const setTasks = useCallback((listType, tasks) => {
    dispatch({ type: 'SET_TASKS', listType, payload: tasks });
  }, []);

  const setAreas = useCallback((areas) => {
    dispatch({ type: 'SET_AREAS', payload: areas });
  }, []);

  const setCounts = useCallback((counts) => {
    dispatch({ type: 'SET_COUNTS', payload: counts });
  }, []);

  const addTask = useCallback((listType, task) => {
    dispatch({ type: 'ADD_TASK', listType, task });
  }, []);

  const updateTask = useCallback((task) => {
    dispatch({ type: 'UPDATE_TASK', task });
  }, []);

  const removeTask = useCallback((taskId) => {
    dispatch({ type: 'REMOVE_TASK', taskId });
  }, []);

  const addArea = useCallback((area) => {
    dispatch({ type: 'ADD_AREA', area });
  }, []);

  const updateArea = useCallback((area) => {
    dispatch({ type: 'UPDATE_AREA', area });
  }, []);

  const removeArea = useCallback((areaId) => {
    dispatch({ type: 'REMOVE_AREA', areaId });
  }, []);

  const reorderAreas = useCallback((areas) => {
    dispatch({ type: 'REORDER_AREAS', areas });
  }, []);

  const value = {
    ...state,
    setLoading,
    setError,
    setTasks,
    setAreas,
    setCounts,
    addTask,
    updateTask,
    removeTask,
    addArea,
    updateArea,
    removeArea,
    reorderAreas
  };

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}; 