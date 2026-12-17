import client from './client';

export function fetchTasks(params = {}) {
  return client.get('/tasks', { params }).then((res) => res.data);
}

export function fetchStats() {
  return client.get('/tasks/stats').then((res) => res.data);
}

export function createTask(payload) {
  return client.post('/tasks', payload).then((res) => res.data.task);
}

export function updateTask(id, payload) {
  return client.patch(`/tasks/${id}`, payload).then((res) => res.data.task);
}

export function deleteTask(id) {
  return client.delete(`/tasks/${id}`).then((res) => res.data);
}
