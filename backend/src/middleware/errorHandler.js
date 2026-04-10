export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    console.error(err.stack);
  } else {
    console.error(`[${new Date().toISOString()}] ${statusCode} ${req.method} ${req.path} — ${err.message}`);
  }

  res.status(statusCode).json({
    error: isProduction && statusCode >= 500 ? 'Erreur serveur interne' : err.message,
    ...(isProduction ? {} : { stack: err.stack }),
  });
};
