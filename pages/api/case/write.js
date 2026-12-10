import fs from 'fs';
import path from 'path';
import { requireAdmin, sendError, safeSlug } from '../../../utils/security';

const MAX_CONTENT = 20000;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!requireAdmin(req, res)) return;
  const { slug, content } = req.body || {};
  const safe = safeSlug(slug);
  if (!safe) return res.status(400).json({ error: 'missing_slug' });
  if (typeof content !== 'string') return res.status(400).json({ error: 'invalid_content' });
  if (content.length > MAX_CONTENT) return res.status(400).json({ error: 'content_too_large' });
  try {
    const dir = path.join(process.cwd(), 'data', 'cases');
    await fs.promises.mkdir(dir, { recursive: true });
    await fs.promises.writeFile(path.join(dir, `${safe}.md`), content, 'utf8');
    return res.status(200).json({ ok: true });
  } catch (err) {
    return sendError(res, 500, 'write_failed', err);
  }
}
