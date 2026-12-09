const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const logActivity = require('../utils/logActivity');
const { removeUpload } = require('../utils/files');
const { STATUSES, PRIORITIES, STATUS_LABELS } = require('../config/constants');

const EDITABLE_FIELDS = ['title', 'description', 'status', 'priority', 'dueDate'];

function pickFields(body = {}) {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] === undefined) continue;
    const value = body[field];
    if (field === 'dueDate') {
      data.dueDate = value || null;
      continue;
    }
    if (typeof value !== 'string') throw new ApiError(400, `Invalid value for ${field}`);
    data[field] = value;
  }
  return data;
}

async function findTask(id) {
  const task = await Task.findById(id);
  if (!task) throw new ApiError(404, 'Task not found');
  return task;
}

async function listTasks(req, res) {
  const { status, priority, q } = req.query;
  const filter = {};

  if (status) {
    if (!STATUSES.includes(status)) throw new ApiError(400, 'Invalid status filter');
    filter.status = status;
  }
  if (priority) {
    if (!PRIORITIES.includes(priority)) throw new ApiError(400, 'Invalid priority filter');
    filter.priority = priority;
  }
  if (typeof q === 'string' && q.trim()) {
    const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = { $regex: escaped, $options: 'i' };
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.json({ tasks });
}

async function createTask(req, res) {
  const task = await Task.create({ ...pickFields(req.body), createdBy: req.user._id });
  await logActivity(req.user, `${req.user.name} created "${task.title}"`, task);
  res.status(201).json({ task });
}

async function getTask(req, res) {
  const task = await findTask(req.params.id);
  res.json({ task });
}

async function updateTask(req, res) {
  const task = await findTask(req.params.id);
  const previousStatus = task.status;

  task.set(pickFields(req.body));
  if (!task.isModified()) return res.json({ task });
  if (task.isModified('title') || task.isModified('description')) task.summary = '';
  await task.save();

  const message =
    previousStatus !== task.status
      ? `${req.user.name} moved "${task.title}" from ${STATUS_LABELS[previousStatus]} to ${STATUS_LABELS[task.status]}`
      : `${req.user.name} updated "${task.title}"`;
  await logActivity(req.user, message, task);

  res.json({ task });
}

async function deleteTask(req, res) {
  const task = await findTask(req.params.id);
  await task.deleteOne();
  await Promise.all(task.attachments.map((file) => removeUpload(file.storedName)));
  await logActivity(req.user, `${req.user.name} deleted "${task.title}"`);
  res.json({ message: 'Task deleted' });
}

module.exports = { findTask, listTasks, createTask, getTask, updateTask, deleteTask };
