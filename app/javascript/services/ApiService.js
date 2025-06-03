class ApiServiceClass {
  constructor() {
    this.baseUrl = '/api';
    this.csrfToken = null;
  }

  setCsrfToken(token) {
    this.csrfToken = token;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CSRF-Token': this.csrfToken,
        ...options.headers
      },
      ...options
    };

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Task endpoints
  async getTasks(listType) {
    return this.request(`/tasks/${listType}`);
  }

  async getAreaTasks(areaId) {
    return this.request(`/areas/${areaId}/tasks`);
  }

  async createTask(taskData) {
    return this.request('/tasks', {
      method: 'POST',
      body: { task: taskData }
    });
  }

  async updateTask(taskId, taskData) {
    return this.request(`/tasks/${taskId}`, {
      method: 'PATCH',
      body: { task: taskData }
    });
  }

  async deleteTask(taskId) {
    return this.request(`/tasks/${taskId}`, {
      method: 'DELETE'
    });
  }

  async completeTask(taskId) {
    return this.request(`/tasks/${taskId}/complete`, {
      method: 'PATCH'
    });
  }

  async incompleteTask(taskId) {
    return this.request(`/tasks/${taskId}/incomplete`, {
      method: 'PATCH'
    });
  }

  async moveTaskToTrash(taskId) {
    return this.request(`/tasks/${taskId}/move_to_trash`, {
      method: 'PATCH'
    });
  }

  async restoreTask(taskId) {
    return this.request(`/tasks/${taskId}/restore`, {
      method: 'PATCH'
    });
  }

  async updateTaskPositions(positions) {
    return this.request('/tasks/update_positions', {
      method: 'PATCH',
      body: { positions }
    });
  }

  async updateTaskArea(taskId, areaId) {
    return this.request(`/tasks/${taskId}/update_area`, {
      method: 'PATCH',
      body: { area_id: areaId }
    });
  }

  // Area endpoints
  async getAreas() {
    return this.request('/areas');
  }

  async createArea(areaData) {
    return this.request('/areas', {
      method: 'POST',
      body: { area: areaData }
    });
  }

  async updateArea(areaId, areaData) {
    return this.request(`/areas/${areaId}`, {
      method: 'PATCH',
      body: { area: areaData }
    });
  }

  async deleteArea(areaId) {
    return this.request(`/areas/${areaId}`, {
      method: 'DELETE'
    });
  }

  async updateAreaPositions(positions) {
    return this.request('/areas/update_positions', {
      method: 'PATCH',
      body: { positions }
    });
  }

  // Recurring task endpoints
  async getRecurringTasks() {
    return this.request('/recurring_tasks');
  }

  async createRecurringTask(recurringTaskData) {
    return this.request('/recurring_tasks', {
      method: 'POST',
      body: { recurring_task: recurringTaskData }
    });
  }

  async updateRecurringTask(recurringTaskId, recurringTaskData) {
    return this.request(`/recurring_tasks/${recurringTaskId}`, {
      method: 'PATCH',
      body: { recurring_task: recurringTaskData }
    });
  }

  async deleteRecurringTask(recurringTaskId) {
    return this.request(`/recurring_tasks/${recurringTaskId}`, {
      method: 'DELETE'
    });
  }
}

export const ApiService = new ApiServiceClass(); 