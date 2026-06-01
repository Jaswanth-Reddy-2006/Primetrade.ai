import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../utils/prisma';
import { env } from '../config/env';
import { sendSuccess, sendCreated } from '../utils/response';
import { ConflictError, BadRequestError, UnauthorizedError, ForbiddenError } from '../utils/errors';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const generateToken = (payload: { id: string; email: string; role: string }) => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as any,
  });
};

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password, role } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictError('A user with this email address already exists');
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create user
    const newUser = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: role || 'USER',
      },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    // Automatically seed initial tasks for newly registered users so they see dummy data
    await prisma.task.createMany({
      data: [
        {
          title: 'Review user authentication routes',
          description: 'Audit user registration and login APIs with JWT token validation and password hashing.',
          status: 'COMPLETED',
          priority: 'HIGH',
          dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          userId: newUser.id,
        },
        {
          title: 'Implement secondary entity CRUD endpoints',
          description: 'Build robust REST APIs for tasks management with validation, versioning and error handling.',
          status: 'IN_PROGRESS',
          priority: 'HIGH',
          dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          userId: newUser.id,
        },
        {
          title: 'Verify input sanitization rules',
          description: 'Test recursive HTML escaping middleware for body payloads to prevent stored XSS attacks.',
          status: 'COMPLETED',
          priority: 'MEDIUM',
          dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          userId: newUser.id,
        },
      ],
    });

    // Generate JWT
    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    sendCreated(
      res,
      {
        user: newUser,
        token,
      },
      'User registered successfully'
    );
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Generate JWT
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    sendSuccess(
      res,
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
        },
        token,
      },
      'Logged in successfully'
    );
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new BadRequestError('User no longer exists');
    }

    sendSuccess(res, user, 'User details retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      throw new ForbiddenError('Only administrators can access the user directory');
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { email: 'asc' },
    });

    sendSuccess(res, users, 'Users directory retrieved successfully');
  } catch (error) {
    next(error);
  }
};
