import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app-error";
import { logErrorToMongo } from "../utils/error-logger";

export const errorHandler = async (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): Promise<Response> => {
  const appError = err instanceof AppError ? err : new AppError(err.message || "Server error", 500, false);

  await logErrorToMongo({
    message: appError.message,
    stack: err.stack,
    context: { isOperational: appError.isOperational },
    path: req.path,
    method: req.method,
  });

  return res.status(appError.statusCode).json({
    success: false,
    message: appError.message,
  });
};

