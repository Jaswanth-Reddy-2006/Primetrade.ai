import { Router } from 'express';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from '../controllers/task.controller';
import { validate } from '../middlewares/validate.middleware';
import { createTaskSchema, updateTaskSchema } from '../validators/task.validator';
import { apiLimiter } from '../middlewares/rateLimiter.middleware';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// Apply auth to all task routes
router.use(authenticate);

/**
 * @openapi
 * /tasks:
 *   post:
 *     summary: Create a new task record
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 100
 *                 example: Set up Redis connection pool
 *               description:
 *                 type: string
 *                 maxLength: 1000
 *                 nullable: true
 *                 example: Build pool configuration to prevent memory leak
 *               status:
 *                 type: string
 *                 enum: [PENDING, IN_PROGRESS, COMPLETED]
 *                 default: PENDING
 *                 example: IN_PROGRESS
 *               priority:
 *                 type: string
 *                 enum: [LOW, MEDIUM, HIGH]
 *                 default: MEDIUM
 *                 example: HIGH
 *               dueDate:
 *                 type: string
 *                 format: date
 *                 nullable: true
 *                 example: "2026-06-15"
 *     responses:
 *       201:
 *         description: Task created successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 */
router.post('/', apiLimiter, validate(createTaskSchema), createTask);

/**
 * @openapi
 * /tasks:
 *   get:
 *     summary: Get tasks list
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     description: Standard users see only their own tasks (reads cached via Redis). Admin users see all tasks across the system.
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/', apiLimiter, getTasks);

/**
 * @openapi
 * /tasks/{id}:
 *   get:
 *     summary: Get single task by UUID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The task UUID
 *     responses:
 *       200:
 *         description: Task details retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (trying to access another user's task)
 *       404:
 *         description: Task not found
 */
router.get('/:id', apiLimiter, getTaskById);

/**
 * @openapi
 * /tasks/{id}:
 *   put:
 *     summary: Update task properties/status
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The task UUID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 100
 *               description:
 *                 type: string
 *                 maxLength: 1000
 *                 nullable: true
 *               status:
 *                 type: string
 *                 enum: [PENDING, IN_PROGRESS, COMPLETED]
 *               priority:
 *                 type: string
 *                 enum: [LOW, MEDIUM, HIGH]
 *               dueDate:
 *                 type: string
 *                 format: date
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Task updated successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Task not found
 */
router.put('/:id', apiLimiter, validate(updateTaskSchema), updateTask);

/**
 * @openapi
 * /tasks/{id}:
 *   delete:
 *     summary: Purge task record from database
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The task UUID
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Task not found
 */
router.delete('/:id', apiLimiter, deleteTask);

export default router;
