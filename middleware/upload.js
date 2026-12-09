const crypto = require('crypto');
const fs = require('fs');
const multer = require('multer');
const ApiError = require('../utils/ApiError');
const { UPLOAD_DIR, ALLOWED_MIME_TYPES, MAX_FILE_SIZE } = require('../config/constants');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const extension = file.mimetype === 'image/png' ? '.png' : '.jpg';
    cb(null, `${crypto.randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  defParamCharset: 'utf8',
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(new ApiError(400, 'Only PNG and JPG images are allowed'));
    }
    cb(null, true);
  },
});

module.exports = upload.single('file');
