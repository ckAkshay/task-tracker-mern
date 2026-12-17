const express = require('express');
const { body } = require('express-validator');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getStats,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

const taskValidationRules = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('status')
    .optional()
    .isIn(['pending', 'in-progress', 'completed'])
    .withMessage('Invalid status'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('dueDate must be a valid date'),
];

router.get('/stats', getStats);

router
  .route('/')
  .get(getTasks)
  .post(
    [body('title').trim().notEmpty().withMessage('Title is required'), ...taskValidationRules],
    createTask
  );

router.route('/:id').get(getTaskById).patch(taskValidationRules, updateTask).delete(deleteTask);

module.exports = router;
