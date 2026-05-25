import 'server-only';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

const uploadsDir = path.join(process.cwd(), 'public', 'uploads');

function getSafeExtension(filename) {
  const ext = path.extname(filename || '').toLowerCase();
  if (!ext || ext.length > 10) return '.png';
  return ext;
}

function normalizePrefix(prefix) {
  return prefix.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
}

export async function saveUploadedFile(file, prefix = 'asset') {
  if (!file || typeof file.arrayBuffer !== 'function' || !file.size) {
    return null;
  }

  await mkdir(uploadsDir, { recursive: true });

  const ext = getSafeExtension(file.name);
  const safePrefix = normalizePrefix(prefix);
  const filename = `${safePrefix}-${Date.now()}-${randomUUID()}${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  await writeFile(path.join(uploadsDir, filename), bytes);

  return `/uploads/${filename}`;
}
