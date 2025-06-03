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
        tasks: { ...state.tasks, [action.listType]: action.payload }
      };
    
    case 'SET_AREAS':
      return { ...state, areas: action.payload };
    
    case 'SET_COUNTS':
      return { ...state, counts: { ...state.counts, ...action.payload } };
    
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    
    default:
      return state;
  }
}

export const AppStateProvider = ({ children, user }) => {
  const [state, dispatch] = useReducer(appStateReducer, {
    ...initialState,
    user: user
  });

  const setLoading = useCallback((loading) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, []);

  const setError = useCallback((error) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  const setUser = useCallback((user) => {
    dispatch({ type: 'SET_USER', payload: user });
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

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const value = {
    ...state,
    setLoading,
    setError,
    setUser,
    setTasks,
    setAreas,
    setCounts,
    clearError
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