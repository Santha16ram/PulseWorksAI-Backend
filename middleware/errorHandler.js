const multer = require('multer');

function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = err.status || 500;
  let message = err.message;

  if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File must be 5 MB or smaller' : 'Upload failed';
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)[0].message;
  } else if (err.name === 'CastError') {
    status = err.path === '_id' ? 404 : 400;
    message = status === 404 ? 'Resource not found' : `Invalid value for ${err.path}`;
  } else if (err.code === 11000) {
    status = 400;
    message = 'An account with this email already exists';
  }

  if (status >= 500) {
    console.error(err);
    if (!err.expose) message = 'Something went wrong';
  }

  res.status(status).json({ message });
}

module.exports = { notFound, errorHandler };
