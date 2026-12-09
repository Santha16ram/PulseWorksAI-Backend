const { STATUS_LABELS } = require('../config/constants');

const STOP_WORDS = new Set(
  'a an and are as at be by do does for from has have how in is it of on or that the this to was what when where which who why will with'.split(' ')
);

const splitSentences = (text) =>
  text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

const keywords = (text) =>
  (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter(
    (word) => word.length > 1 && !STOP_WORDS.has(word)
  );

function formatDate(date) {
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' });
}

function buildSummary(task) {
  const overview = splitSentences(task.description).slice(0, 2).join(' ');
  const due = task.dueDate ? `due ${formatDate(task.dueDate)}` : 'no due date';
  const count = task.attachments.length;

  return [
    `"${task.title}" is ${STATUS_LABELS[task.status].toLowerCase()}, ${task.priority} priority, ${due}.`,
    overview || 'No description has been added yet.',
    `${count} attachment${count === 1 ? '' : 's'} on file.`,
  ].join(' ');
}

function answerQuestion(task, question) {
  const terms = keywords(question);
  const sources = [
    { label: 'Task title', text: task.title },
    ...splitSentences(task.description).map((text) => ({ label: 'Task description', text })),
    ...task.attachments.map((file) => ({ label: file.originalName, text: file.originalName })),
  ];

  const matches = sources
    .map((source) => {
      const words = new Set(keywords(source.text));
      return { ...source, score: terms.filter((term) => words.has(term)).length };
    })
    .filter((source) => source.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (!matches.length) {
    return { answer: 'I could not find anything about that in this task.', sources: [] };
  }

  return {
    answer: matches.map((match) => match.text).join(' '),
    sources: [...new Set(matches.map((match) => match.label))],
  };
}

module.exports = { buildSummary, answerQuestion };
