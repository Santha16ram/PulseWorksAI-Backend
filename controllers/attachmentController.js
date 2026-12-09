const path = require('path');
const ApiError = require('../utils/ApiError');
const logActivity = require('../utils/logActivity');
const { hasValidSignature, removeUpload } = require('../utils/files');
const { findTask } = require('./taskController');
const { UPLOAD_DIR } = require('../config/constants');

async function addAttachment(req, res) {
  const { file } = req;
  if (!file) throw new ApiError(400, 'Choose a PNG or JPG file to upload');

  try {
    if (!(await hasValidSignature(file.path, file.mimetype))) {
      throw new ApiError(400, 'File content is not a valid PNG or JPG image');
    }

    const task = await findTask(req.params.id);
    task.attachments.push({
      originalName: file.originalname,
      storedName: file.filename,
      mimeType: file.mimetype,
      size: file.size,
    });
    task.summary = '';
    await task.save();
    await logActivity(req.user, `${req.user.name} attached ${file.originalname} to "${task.title}"`, task);

    res.status(201).json({ task });
  } catch (error) {
    await removeUpload(file.filename);
    throw error;
  }
}

async function getAttachment(req, res) {
  const task = await findTask(req.params.id);
  const attachment = task.attachments.id(req.params.attachmentId);
  if (!attachment) throw new ApiError(404, 'Attachment not found');

  res.set('X-Content-Type-Options', 'nosniff');
  res.type(attachment.mimeType);
  res.sendFile(path.join(UPLOAD_DIR, attachment.storedName));
}

async function deleteAttachment(req, res) {
  const task = await findTask(req.params.id);
  const attachment = task.attachments.id(req.params.attachmentId);
  if (!attachment) throw new ApiError(404, 'Attachment not found');

  const { storedName, originalName } = attachment;
  attachment.deleteOne();
  task.summary = '';
  await task.save();
  await removeUpload(storedName);
  await logActivity(req.user, `${req.user.name} removed ${originalName} from "${task.title}"`, task);

  res.json({ task });
}

module.exports = { addAttachment, getAttachment, deleteAttachment };
