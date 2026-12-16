const multer = require('multer');
const ApiError = require('../utils/ApiError');

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

function handleImageUploadMiddleware(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new ApiError(413, 'FILE_TOO_LARGE', 'Image size must not exceed 10 MB'));
      }
      return next(new ApiError(400, 'UPLOAD_ERROR', err.message));
    }
    if (err) {
      return next(err);
    }
    return next();
  });
}

module.exports = { handleImageUploadMiddleware, MAX_FILE_SIZE_BYTES };
