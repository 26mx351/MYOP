const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const UPLOAD_DIR = path.join(__dirname, 'uploads');

function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/* Saves a data:image/... base64 string to server/uploads/ and returns { url, mime } */
function saveDataUrl(dataUrl, prefix = 'img') {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return null;
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  ensureUploadDir();
  const mime = match[1].toLowerCase();
  const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
  const name = `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  const fullPath = path.join(UPLOAD_DIR, name);
  fs.writeFileSync(fullPath, Buffer.from(match[2], 'base64'));
  return { url: `/uploads/${name}`, mime };
}

module.exports = { UPLOAD_DIR, ensureUploadDir, saveDataUrl };
