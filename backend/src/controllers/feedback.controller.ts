import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { sendCreated } from '../utils/response';
import { BadRequestError } from '../utils/errors';

export const createFeedback = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, message } = req.body;

    if (!name || typeof name !== 'string' || name.trim() === '') {
      throw new BadRequestError('Name is required');
    }

    if (!email || typeof email !== 'string' || !/\S+@\S+\.\S+/.test(email)) {
      throw new BadRequestError('A valid email is required');
    }

    if (!message || typeof message !== 'string' || message.trim() === '') {
      throw new BadRequestError('Message is required');
    }

    const newFeedback = await prisma.feedback.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        message: message.trim(),
      },
    });

    sendCreated(res, newFeedback, 'Feedback submitted successfully');
  } catch (error) {
    next(error);
  }
};
