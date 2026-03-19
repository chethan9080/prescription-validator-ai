import { AppError } from './errorHandler.js';

/**
 * Middleware factory for request validation.
 * Pass a validation function (req) => string | null
 * returning an error message or null if valid.
 */
export const validate = (validatorFn) => (req, res, next) => {
  const error = validatorFn(req);
  if (error) return next(new AppError(error, 400));
  next();
};
