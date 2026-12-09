const fs = require('fs/promises');
const path = require('path');
const { UPLOAD_DIR } = require('../config/constants');

const SIGNATURES = {
  'image/png': [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  'image/jpeg': [0xff, 0xd8, 0xff],
};

async function hasValidSignature(filePath, mimeType) {
  const expected = SIGNATURES[mimeType];
  if (!expected) return false;

  const handle = await fs.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(expected.length);
    await handle.read(buffer, 0, expected.length, 0);
    return expected.every((byte, i) => buffer[i] === byte);
  } finally {
    await handle.close();
  }
}

function removeUpload(storedName) {
  return fs.rm(path.join(UPLOAD_DIR, storedName), { force: true });
}

module.exports = { hasValidSignature, removeUpload };
