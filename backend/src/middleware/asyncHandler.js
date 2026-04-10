/**
 * Wraps an async route handler so that any rejected promise is forwarded
 * to Express's next(err) error pipeline instead of crashing the server.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
