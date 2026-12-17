import { useState } from 'react';

const EMPTY = { title: '', description: '', priority: 'medium', dueDate: '' };

export default function TaskForm({ onSubmit, initial = EMPTY, submitLabel = 'Add Task', onCancel }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onSubmit({ ...form, dueDate: form.dueDate || null });
      if (submitLabel === 'Add Task') setForm(EMPTY);
    } catch (err) {
      setError(err.message || 'Could not save task');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      {error && <p className="form-error">{error}</p>}
      <input
        name="title"
        placeholder="Task title"
        value={form.title}
        onChange={handleChange}
        maxLength={120}
      />
      <textarea
        name="description"
        placeholder="Description (optional)"
        value={form.description}
        onChange={handleChange}
        maxLength={1000}
        rows={2}
      />
      <div className="form-row">
        <select name="priority" value={form.priority} onChange={handleChange}>
          <option value="low">Low priority</option>
          <option value="medium">Medium priority</option>
          <option value="high">High priority</option>
        </select>
        <input
          type="date"
          name="dueDate"
          value={form.dueDate ? form.dueDate.substring(0, 10) : ''}
          onChange={handleChange}
        />
      </div>
      <div className="form-row">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
