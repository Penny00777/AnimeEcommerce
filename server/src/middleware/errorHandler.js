// Simple centralized error handler
// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, next) {
  const isDevelopment = process.env.NODE_ENV !== 'production'
  
  // Log error details
  if (isDevelopment) {
    // eslint-disable-next-line no-console
    console.error('API Error:', err)
  } else {
    // In production, log minimal info (consider using a logging service)
    // eslint-disable-next-line no-console
    console.error('API Error:', {
      message: err.message,
      status: err.status || 500,
      path: req.path,
      method: req.method,
    })
  }

  const status = err.status || 500
  // Don't expose internal error details in production
  const message = isDevelopment
    ? err.message || 'Something went wrong'
    : status === 500
      ? 'Internal server error'
      : err.message || 'Something went wrong'

  res.status(status).json({ message })
}
