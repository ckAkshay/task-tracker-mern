import { useCallback, useEffect, useState } from 'react';
import TaskForm from '../components/TaskForm';
import TaskItem from '../components/TaskItem';
import StatsBar from '../components/StatsBar';
import { createTask, deleteTask, fetchStats, fetchTasks, updateTask } from '../api/tasks';
import { getErrorMessage } from '../api/client';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== '')
      );
      const [taskRes, statsRes] = await Promise.all([fetchTasks(cleanFilters), fetchStats()]);
      setTasks(taskRes.tasks);
      setStats(statsRes);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreate(data) {
    try {
      await createTask(data);
      await loadData();
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  }

  async function handleUpdate(id, data) {
    try {
      await updateTask(id, data);
      await loadData();
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(id);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="dashboard">
      <StatsBar stats={stats} />

      <section className="panel">
        <h2>New task</h2>
        <TaskForm onSubmit={handleCreate} />
      </section>

      <section className="panel">
        <div className="filters">
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
          <select
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
          >
            <option value="">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <input
            placeholder="Search by title..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>

        {error && <p className="form-error">{error}</p>}
        {loading ? (
          <p>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="empty-state">No tasks yet. Add one above.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <TaskItem key={task._id} task={task} onUpdate={handleUpdate} onDelete={handleDelete} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
