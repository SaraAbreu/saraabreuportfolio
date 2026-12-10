import fs from 'fs';
import path from 'path';
import { requireAdmin, sendError, safeSlug } from '../../../utils/security';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'method' });
  if (!requireAdmin(req, res)) return;
  const slug = safeSlug(req.query.slug);
  if (!slug) return res.status(400).json({ error: 'missing_slug' });
  try {
    const file = path.join(process.cwd(), 'data', 'cases', `${slug}.md`);
    const content = await fs.promises.readFile(file, 'utf8').catch(() => null);
    if (content === null) return res.status(404).json({ error: 'not_found' });
    return res.status(200).json({ content });
  } catch (err) {
    return sendError(res, 500, 'read_failed', err);
  }
}
