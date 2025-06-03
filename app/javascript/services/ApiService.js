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

  // Task methods
  async getTasks(listType) {
    return this.request(`/tasks/${listType}`);
  }

  async createTask(taskData) {
    return this.request('/tasks', {
      method: 'POST',
      body: taskData
    });
  }

  async updateTask(taskId, updates) {
    return this.request(`/tasks/${taskId}`, {
      method: 'PATCH',
      body: { task: updates }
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

  async deleteTask(taskId) {
    return this.request(`/tasks/${taskId}`, {
      method: 'DELETE'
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

  // Area methods
  async getAreas() {
    return this.request('/areas');
  }

  async getAreaTasks(areaId) {
    return this.request(`/areas/${areaId}/tasks`);
  }

  async createArea(areaData) {
    return this.request('/areas', {
      method: 'POST',
      body: areaData
    });
  }

  async updateArea(areaId, updates) {
    return this.request(`/areas/${areaId}`, {
      method: 'PATCH',
      body: { area: updates }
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

  // Recurring task methods
  async getRecurringTasks() {
    return this.request('/recurring_tasks');
  }

  async createRecurringTask(taskData) {
    return this.request('/recurring_tasks', {
      method: 'POST',
      body: taskData
    });
  }

  async updateRecurringTask(taskId, updates) {
    return this.request(`/recurring_tasks/${taskId}`, {
      method: 'PATCH',
      body: { recurring_task: updates }
    });
  }

  async deleteRecurringTask(taskId) {
    return this.request(`/recurring_tasks/${taskId}`, {
      method: 'DELETE'
    });
  }
}

export const ApiService = new ApiServiceClass(); 