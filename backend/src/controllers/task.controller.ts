import { Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { cache } from '../utils/redis';
import { sendSuccess, sendCreated } from '../utils/response';
import { NotFoundError, ForbiddenError, UnauthorizedError } from '../utils/errors';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

// Helper to invalidate task cache
const invalidateTaskCache = async (userId: string) => {
  // Invalidate specific user cache
  await cache.del(`tasks:user:${userId}`);
  // Invalidate admin cache since they view all
  await cache.del('tasks:admin:all');
};

export const createTask = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const { title, description, status, priority, dueDate, assignedUserId } = req.body;

    const targetUserId = (req.user.role === 'ADMIN' && assignedUserId) ? assignedUserId : req.user.id;

    const newTask = await prisma.task.create({
      data: {
        title,
        description,
        status: status || 'PENDING',
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        userId: targetUserId,
      },
    });

    // Invalidate caches
    await invalidateTaskCache(targetUserId);
    if (targetUserId !== req.user.id) {
      await invalidateTaskCache(req.user.id);
    }

    sendCreated(res, newTask, 'Task created successfully');
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const isAdmin = req.user.role === 'ADMIN';
    const cacheKey = isAdmin ? 'tasks:admin:all' : `tasks:user:${req.user.id}`;

    // Try cache first
    const cachedData = await cache.get(cacheKey);
    if (cachedData) {
      console.log(`⚡ Cache hit for key: ${cacheKey}`);
      sendSuccess(
        res,
        JSON.parse(cachedData),
        'Tasks retrieved successfully (cached)'
      );
      return;
    }

    console.log(`🐢 Cache miss for key: ${cacheKey}. Fetching from database...`);
    let tasks;

    if (isAdmin) {
      // Admins see all tasks, including user email details
      tasks = await prisma.task.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              email: true,
            },
          },
        },
      });
    } else {
      // Standard users only see their own tasks
      tasks = await prisma.task.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: 'desc' },
      });

      if (tasks.length === 0) {
        console.log(`🌱 Standard user ${req.user.email} has 0 tasks. Performing automatic dummy task generation...`);
        const dummyTasksData = [
          {
            title: 'Verify user authentication JWT tokens',
            description: 'Inspect auth headers and payload structures, testing token expirations and key validation rules.',
            status: 'COMPLETED' as const,
            priority: 'HIGH' as const,
            dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            userId: req.user.id,
          },
          {
            title: 'Implement task management CRUD controllers',
            description: 'Write Express endpoints for creating, reading, updating, and deleting database task entries.',
            status: 'IN_PROGRESS' as const,
            priority: 'HIGH' as const,
            dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
            userId: req.user.id,
          },
          {
            title: 'Audit application CORS permission rules',
            description: 'Enforce domain limitations on API cross-origin requests, blocking unrecognized domains.',
            status: 'COMPLETED' as const,
            priority: 'MEDIUM' as const,
            dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            userId: req.user.id,
          },
          {
            title: 'Configure request rate limiter thresholds',
            description: 'Protect auth gateways from brute-force scripts by blocking IPs exceeding maximum login counts.',
            status: 'PENDING' as const,
            priority: 'MEDIUM' as const,
            dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
            userId: req.user.id,
          },
          {
            title: 'Prepare project architectural notes',
            description: 'Write documentation explaining PostgreSQL mapping, API security setups, and monorepo configurations.',
            status: 'PENDING' as const,
            priority: 'LOW' as const,
            dueDate: null,
            userId: req.user.id,
          }
        ];

        await prisma.task.createMany({
          data: dummyTasksData,
        });

        tasks = await prisma.task.findMany({
          where: { userId: req.user.id },
          orderBy: { createdAt: 'desc' },
        });
      }
    }

    // Set cache (expires in 5 minutes)
    await cache.setEx(cacheKey, 300, JSON.stringify(tasks));

    sendSuccess(res, tasks, 'Tasks retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            email: true,
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundError('Task not found');
    }

    // RBAC: Check if current user is owner OR an admin
    if (task.userId !== req.user.id && req.user.role !== 'ADMIN') {
      throw new ForbiddenError('You do not have permission to view this task');
    }

    sendSuccess(res, task, 'Task details retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const { id } = req.params;
    const { title, description, status, priority, dueDate, assignedUserId } = req.body;

    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundError('Task not found');
    }

    // RBAC check
    if (task.userId !== req.user.id && req.user.role !== 'ADMIN') {
      throw new ForbiddenError('You do not have permission to update this task');
    }

    const updateData: any = {
      title: title !== undefined ? title : undefined,
      description: description !== undefined ? description : undefined,
      status: status !== undefined ? status : undefined,
      priority: priority !== undefined ? priority : undefined,
      dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : undefined,
    };

    if (req.user.role === 'ADMIN' && assignedUserId !== undefined) {
      updateData.userId = assignedUserId;
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updateData,
    });

    // Invalidate cache for task owner and admin
    await invalidateTaskCache(task.userId);
    if (req.user.role === 'ADMIN' && assignedUserId && assignedUserId !== task.userId) {
      await invalidateTaskCache(assignedUserId);
    }

    sendSuccess(res, updatedTask, 'Task updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundError('Task not found');
    }

    // RBAC check
    if (task.userId !== req.user.id && req.user.role !== 'ADMIN') {
      throw new ForbiddenError('You do not have permission to delete this task');
    }

    await prisma.task.delete({
      where: { id },
    });

    // Invalidate cache for task owner and admin
    await invalidateTaskCache(task.userId);

    sendSuccess(res, null, 'Task deleted successfully');
  } catch (error) {
    next(error);
  }
};
