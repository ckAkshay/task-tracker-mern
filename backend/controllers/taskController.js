const { validationResult } = require('express-validator');
const Task = require('../models/Task');

async function createTask(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { title, description, priority, status, dueDate } = req.body;
    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      priority,
      status,
      dueDate: dueDate || null,
    });

    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

async function getTasks(req, res, next) {
  try {
    const { status, priority, search, sort } = req.query;
    const filter = { user: req.user._id };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const sortMap = {
      dueDateAsc: { dueDate: 1 },
      dueDateDesc: { dueDate: -1 },
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
    };

    const tasks = await Task.find(filter).sort(sortMap[sort] || { createdAt: -1 });
    res.status(200).json({ count: tasks.length, tasks });
  } catch (err) {
    next(err);
  }
}

async function getTaskById(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(200).json({ task });
  } catch (err) {
    next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const allowed = ['title', 'description', 'priority', 'status', 'dueDate'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    if (req.body.status !== undefined) {
      task.completedAt = req.body.status === 'completed' ? new Date() : null;
    }

    await task.save();
    res.status(200).json({ task });
  } catch (err) {
    next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(200).json({ message: 'Task deleted', task });
  } catch (err) {
    next(err);
  }
}

async function getStats(req, res, next) {
  try {
    const userId = req.user._id;
    const [total, completed, inProgress, pending, overdue] = await Promise.all([
      Task.countDocuments({ user: userId }),
      Task.countDocuments({ user: userId, status: 'completed' }),
      Task.countDocuments({ user: userId, status: 'in-progress' }),
      Task.countDocuments({ user: userId, status: 'pending' }),
      Task.countDocuments({
        user: userId,
        status: { $ne: 'completed' },
        dueDate: { $ne: null, $lt: new Date() },
      }),
    ]);

    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

    res.status(200).json({ total, completed, inProgress, pending, overdue, completionRate });
  } catch (err) {
    next(err);
  }
}

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask, getStats };
