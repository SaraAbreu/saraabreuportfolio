import fs from 'fs';
import path from 'path';
import projects from '../../data/projects';
import { requireAdmin, sendError, safeSlug } from '../../utils/security';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!requireAdmin(req, res)) return;
  try {
    const { slug } = req.body || {};
    const project = projects.find((p) => p.slug === slug);
    if (!project) return res.status(404).json({ error: 'project not found' });

    const dir = path.join(process.cwd(), 'data', 'cases');
    await fs.promises.mkdir(dir, { recursive: true });
    const file = path.join(dir, `${safeSlug(project.slug)}.md`);
    const content = `# ${project.title}

## Contexto

${project.short}

## Objetivos

${project.objectives.map((o) => `- ${o}`).join('\n')}

## Reto

${project.challenge}

## Solución

${project.solution}

## Resultados y métricas

${project.metrics.map((m) => `- **${m.label}**: ${m.value}`).join('\n')}

## Rol y duración

- Rol: ${project.role}
- Duración: ${project.duration}

## Galería

<!-- Añade imágenes en public/projects/${slug}/ y referencia aquí -->

`;

    await fs.promises.writeFile(file, content, 'utf8');
    res.status(200).json({ path: `data/cases/${safeSlug(project.slug)}.md` });
  } catch (err) {
    return sendError(res, 500, 'generate_case_failed', err);
  }
}
