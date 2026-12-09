const ApiError = require('../utils/ApiError');
const { buildSummary, answerQuestion } = require('../utils/insights');
const { summariseWithGemini, askWithGemini } = require('../utils/gemini');
const { geminiApiKey } = require('../config/env');
const { findTask } = require('./taskController');

async function summarise(req, res) {
  const task = await findTask(req.params.id);
  task.summary = geminiApiKey ? await summariseWithGemini(task) : buildSummary(task);
  await task.save({ timestamps: false });
  res.json({ summary: task.summary });
}

async function ask(req, res) {
  const { question } = req.body || {};
  if (typeof question !== 'string' || !question.trim() || question.length > 300) {
    throw new ApiError(400, 'Enter a question of up to 300 characters');
  }

  const task = await findTask(req.params.id);
  const result = geminiApiKey
    ? await askWithGemini(task, question.trim())
    : answerQuestion(task, question);
  res.json(result);
}

module.exports = { summarise, ask };
