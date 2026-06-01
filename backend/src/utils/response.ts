import { Response } from 'express';

export const sendSuccess = (
  res: Response,
  data: any,
  message: string = 'Success',
  statusCode: number = 200
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendCreated = (
  res: Response,
  data: any,
  message: string = 'Created successfully'
) => {
  return sendSuccess(res, data, message, 201);
};
