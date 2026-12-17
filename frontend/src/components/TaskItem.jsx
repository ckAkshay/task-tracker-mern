import { useState } from 'react';
import TaskForm from './TaskForm';

const STATUS_LABEL = {
  pending: 'Pending',
  'in-progress': 'In progress',
  completed: 'Completed',
};

function isOverdue(task) {
  return task.status !== 'completed' && task.dueDate && new Date(task.dueDate) < new Date();
}

export default function TaskItem({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);

  async function cycleStatus() {
    const order = ['pending', 'in-progress', 'completed'];
    const next = order[(order.indexOf(task.status) + 1) % order.length];
    await onUpdate(task._id, { status: next });
  }

  if (editing) {
    return (
      <li className="task-item editing">
        <TaskForm
          initial={{
            title: task.title,
            description: task.description || '',
            priority: task.priority,
            dueDate: task.dueDate || '',
          }}
          submitLabel="Save changes"
          onCancel={() => setEditing(false)}
          onSubmit={async (data) => {
            await onUpdate(task._id, data);
            setEditing(false);
          }}
        />
      </li>
    );
  }

  return (
    <li className={`task-item priority-${task.priority} status-${task.status}`}>
      <div className="task-main">
        <button type="button" className="status-pill" onClick={cycleStatus} title="Click to change status">
          {STATUS_LABEL[task.status]}
        </button>
        <div className="task-text">
          <h3>{task.title}</h3>
          {task.description && <p>{task.description}</p>}
          <div className="task-meta">
            <span className={`tag tag-${task.priority}`}>{task.priority}</span>
            {task.dueDate && (
              <span className={isOverdue(task) ? 'overdue' : ''}>
                Due {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="task-actions">
        <button type="button" className="btn btn-ghost" onClick={() => setEditing(true)}>
          Edit
        </button>
        <button type="button" className="btn btn-danger" onClick={() => onDelete(task._id)}>
          Delete
        </button>
      </div>
    </li>
  );
}
