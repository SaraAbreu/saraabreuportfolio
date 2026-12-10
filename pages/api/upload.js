import fs from 'fs';
import path from 'path';
import { requireAdmin, sendError, safeSlug, parseImageDataUrl, safeFileName } from '../../utils/security';

export const config = { api: { bodyParser: { sizeLimit: '8mb' } } };

const MAX_FILES = 12;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB por archivo

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!requireAdmin(req, res)) return;

  const { slug, files } = req.body || {};
  if (!slug) return res.status(400).json({ error: 'missing_slug' });
  if (!Array.isArray(files) || files.length === 0) return res.status(400).json({ error: 'missing_files' });
  if (files.length > MAX_FILES) return res.status(400).json({ error: 'too_many_files' });

  // Validar TODO antes de escribir nada: tipo real, tamaño y nombre seguro.
  const folder = safeSlug(slug) || 'project';
  const valid = [];
  for (const f of files) {
    const img = parseImageDataUrl(f && f.dataUrl, MAX_FILE_BYTES);
    if (!img) return res.status(400).json({ error: 'invalid_file' });
    valid.push({ ...img, name: safeFileName(f.name, img.ext) });
  }

  try {
    const s3Bucket = process.env.S3_BUCKET;
    const s3Region = process.env.AWS_REGION || process.env.S3_REGION;
    const written = [];

    if (s3Bucket) {
      const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3');
      const client = new S3Client({ region: s3Region });
      for (const f of valid) {
        const key = `projects/${folder}/${f.name}`;
        await client.send(
          new PutObjectCommand({ Bucket: s3Bucket, Key: key, Body: f.buffer, ContentType: f.mime, ACL: 'public-read' })
        );
        written.push(`https://${s3Bucket}.s3.${s3Region}.amazonaws.com/${key}`);
      }
      return res.status(200).json({ written });
    }

    // Sistema de archivos local (solo desarrollo). Comprobamos que el destino
    // queda dentro de la carpeta prevista aunque el nombre ya esté saneado.
    const dir = path.join(process.cwd(), 'public', 'projects', folder);
    await fs.promises.mkdir(dir, { recursive: true });
    for (const f of valid) {
      const dest = path.resolve(dir, f.name);
      if (!dest.startsWith(dir + path.sep)) return res.status(400).json({ error: 'invalid_file' });
      await fs.promises.writeFile(dest, f.buffer);
      written.push(`/projects/${folder}/${f.name}`);
    }
    return res.status(200).json({ written });
  } catch (err) {
    return sendError(res, 500, 'upload_failed', err);
  }
}
