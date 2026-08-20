#!/usr/bin/env node

import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync
} from 'node:fs';
import { spawn } from 'node:child_process';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const studioAssets = existsSync(join(here, 'studio'))
  ? join(here, 'studio')
  : resolve(here, '..', 'assets', 'studio');
const command = process.argv[2];
const targetArg = process.argv[3];

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

function arg(name, fallback = null) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

function fail(message) {
  console.error(`\nPost Sky Studio: ${message}\n`);
  process.exit(1);
}

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function safeProjectDir(input) {
  if (!input) fail('informe a pasta do carrossel.');
  const dir = resolve(input);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) fail(`pasta não encontrada: ${dir}`);
  return dir;
}

function projectPath(dir) {
  return join(dir, 'postsky.project.json');
}

function validateProject(project) {
  const errors = [];
  if (!project || typeof project !== 'object') errors.push('o projeto precisa ser um objeto JSON');
  if (project?.version !== 1) errors.push('version precisa ser 1');
  if (!Number.isFinite(project?.canvas?.width) || !Number.isFinite(project?.canvas?.height)) {
    errors.push('canvas.width e canvas.height são obrigatórios');
  }
  if (!project?.theme || typeof project.theme !== 'object') errors.push('theme é obrigatório');
  if (!Array.isArray(project?.slides) || project.slides.length === 0) errors.push('slides precisa ter ao menos um item');
  const ids = new Set();
  for (const [slideIndex, slide] of (project?.slides || []).entries()) {
    if (!Array.isArray(slide.elements)) errors.push(`slide ${slideIndex + 1}: elements precisa ser uma lista`);
    for (const element of slide.elements || []) {
      if (!element.id) errors.push(`slide ${slideIndex + 1}: elemento sem id`);
      else if (ids.has(element.id)) errors.push(`id duplicado: ${element.id}`);
      else ids.add(element.id);
      if (!['text', 'shape', 'image'].includes(element.type)) errors.push(`elemento ${element.id}: type inválido`);
    }
  }
  if (errors.length) throw new Error(errors.join('; '));
  return project;
}

function loadProject(dir) {
  const file = projectPath(dir);
  if (!existsSync(file)) fail(`não encontrei ${file}. Gere o JSON canônico antes de abrir o Studio.`);
  try {
    return validateProject(JSON.parse(readFileSync(file, 'utf8')));
  } catch (error) {
    fail(`projeto inválido: ${error.message}`);
  }
}

function tokenColor(value, fallback = 'text') {
  if (!value) return `var(--ps-${fallback})`;
  return /^[a-z][a-zA-Z0-9-]*$/.test(value) ? `var(--ps-${value})` : value;
}

function elementHtml(element) {
  const common = [
    `left:${Number(element.x || 0)}px`,
    `top:${Number(element.y || 0)}px`,
    `width:${Number(element.width || 0)}px`,
    `height:${Number(element.height || 0)}px`,
    `transform:rotate(${Number(element.rotation || 0)}deg)`,
    `opacity:${element.opacity ?? 1}`
  ].join(';');
  if (element.type === 'shape') {
    return `<div class="ps-element ps-shape" data-element-id="${escapeHtml(element.id)}" style="${common};background:${tokenColor(element.fill, 'surface')};border-radius:${Number(element.radius || 0)}px"></div>`;
  }
  if (element.type === 'image') {
    return `<img class="ps-element ps-image" data-element-id="${escapeHtml(element.id)}" src="../${escapeHtml(element.src)}" alt="" style="${common};object-fit:${element.fit || 'cover'};border-radius:${Number(element.radius || 0)}px">`;
  }
  const role = escapeHtml(element.role || 'body');
  const papel = { headline: 'manchete', eyebrow: 'sobretitulo', footer: 'fonte', body: 'corpo' }[element.role] || 'corpo';
  const style = [
    common,
    `color:${tokenColor(element.color, 'text')}`,
    `font-size:${Number(element.fontSize || 32)}px`,
    `font-weight:${Number(element.fontWeight || 400)}`,
    `line-height:${Number(element.lineHeight || 1.15)}`,
    `text-align:${element.align || 'left'}`,
    `letter-spacing:${Number(element.letterSpacing || 0)}px`
  ].join(';');
  return `<div class="ps-element ps-text ${role}" data-element-id="${escapeHtml(element.id)}" data-papel="${papel}" style="${style}">${escapeHtml(element.content).replaceAll('\n', '<br>')}</div>`;
}

function slideHtml(project, slide, index) {
  const { width, height } = project.canvas;
  const themeVars = Object.entries(project.theme)
    .filter(([key]) => key !== 'fontFamily')
    .map(([key, value]) => `--ps-${key}:${value}`)
    .join(';');
  const background = slide.background || {};
  const bgColor = tokenColor(background.color, 'background');
  const bgImage = background.image ? `url('../${escapeHtml(background.image)}')` : 'none';
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(slide.name || `Slide ${index + 1}`)}</title>
<style>
*{box-sizing:border-box}html,body{margin:0;background:#111}.slide{position:relative;overflow:hidden;width:${width}px;height:${height}px;${themeVars};background-color:${bgColor};background-image:${bgImage};background-size:cover;background-position:center;font-family:${project.theme.fontFamily || 'Inter,Arial,sans-serif'}}
.ps-element{position:absolute;margin:0}.ps-text{white-space:pre-wrap;overflow:hidden}.ps-image{display:block}.headline{font-weight:800}
</style></head><body><main class="slide" data-slide-index="${index}">${(slide.elements || []).map(elementHtml).join('')}</main></body></html>`;
}

function renderProject(project, dir) {
  validateProject(project);
  const slidesDir = join(dir, 'slides');
  mkdirSync(slidesDir, { recursive: true });
  project.slides.forEach((slide, index) => {
    writeFileSync(join(slidesDir, `slide-${String(index + 1).padStart(2, '0')}.html`), slideHtml(project, slide, index));
  });
  return slidesDir;
}

function saveProject(project, dir) {
  validateProject(project);
  const file = projectPath(dir);
  const temp = `${file}.tmp`;
  writeFileSync(temp, `${JSON.stringify(project, null, 2)}\n`);
  renameSync(temp, file);
  renderProject(project, dir);
}

function sampleProject(title = 'Post Sky Studio') {
  return {
    version: 1,
    title,
    slug: 'post-sky-studio',
    canvas: { width: 1080, height: 1350 },
    theme: {
      background: '#0B0B0D', surface: '#17171B', text: '#F7F7F5', muted: '#A3A3A8',
      accent: '#E31B23', highlight: '#FF4D55', fontFamily: 'Inter, Arial, sans-serif'
    },
    slides: [{
      id: 'slide-1', name: 'Capa', background: { color: 'background' }, elements: [
        { id: 's1-accent', type: 'shape', x: 84, y: 88, width: 164, height: 18, fill: 'accent', radius: 9 },
        { id: 's1-kicker', type: 'text', role: 'eyebrow', content: 'POST SKY', x: 84, y: 146, width: 912, height: 52, fontSize: 28, fontWeight: 700, lineHeight: 1.1, color: 'highlight' },
        { id: 's1-title', type: 'text', role: 'headline', content: title, x: 84, y: 270, width: 912, height: 430, fontSize: 94, fontWeight: 800, lineHeight: 0.98, color: 'text' },
        { id: 's1-body', type: 'text', role: 'body', content: 'Clique em um texto para editar. Arraste para reposicionar.', x: 84, y: 790, width: 912, height: 160, fontSize: 38, fontWeight: 450, lineHeight: 1.25, color: 'muted' },
        { id: 's1-footer', type: 'text', role: 'footer', content: '@seuperfil', x: 84, y: 1196, width: 420, height: 48, fontSize: 28, fontWeight: 650, lineHeight: 1.1, color: 'text' }
      ]
    }]
  };
}

function safeInside(root, requested) {
  const file = resolve(root, requested);
  const rel = relative(root, file);
  if (rel.startsWith(`..${sep}`) || rel === '..' || rel.includes(`..${sep}`)) return null;
  return file;
}

function respond(res, status, body, contentType = 'text/plain; charset=utf-8') {
  res.writeHead(status, {
    'content-type': contentType,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'content-security-policy': "default-src 'self' data: blob:; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'"
  });
  res.end(body);
}

function authorized(req, url, token) {
  return url.searchParams.get('token') === token || req.headers['x-postsky-token'] === token;
}

function startServer(dir, port, token) {
  const server = createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);

    if (url.pathname === '/api/project' && req.method === 'GET') {
      if (!authorized(req, url, token)) return respond(res, 403, 'Token inválido.');
      return respond(res, 200, JSON.stringify(loadProject(dir)), mime['.json']);
    }
    if (url.pathname === '/api/project' && req.method === 'POST') {
      if (!authorized(req, url, token)) return respond(res, 403, 'Token inválido.');
      let size = 0;
      const chunks = [];
      req.on('data', (chunk) => {
        size += chunk.length;
        if (size > 5 * 1024 * 1024) req.destroy();
        else chunks.push(chunk);
      });
      req.on('end', () => {
        try {
          const project = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          saveProject(project, dir);
          respond(res, 200, JSON.stringify({ ok: true, savedAt: new Date().toISOString() }), mime['.json']);
        } catch (error) {
          respond(res, 400, JSON.stringify({ ok: false, error: error.message }), mime['.json']);
        }
      });
      return;
    }
    if (url.pathname.startsWith('/project/')) {
      if (!authorized(req, url, token)) return respond(res, 403, 'Token inválido.');
      const file = safeInside(dir, decodeURIComponent(url.pathname.slice('/project/'.length)));
      if (!file || !existsSync(file) || !statSync(file).isFile()) return respond(res, 404, 'Arquivo não encontrado.');
      return respond(res, 200, readFileSync(file), mime[extname(file).toLowerCase()] || 'application/octet-stream');
    }

    const assetName = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    const asset = safeInside(studioAssets, assetName);
    if (!asset || !existsSync(asset) || !statSync(asset).isFile()) return respond(res, 404, 'Não encontrado.');
    return respond(res, 200, readFileSync(asset), mime[extname(asset).toLowerCase()] || 'application/octet-stream');
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`Post Sky Studio ativo em http://127.0.0.1:${port}/?token=${token}`);
  });
}

async function findPort(start = 43110) {
  for (let port = start; port < start + 100; port++) {
    const free = await new Promise((resolveFree) => {
      const probe = createServer();
      probe.once('error', () => resolveFree(false));
      probe.listen(port, '127.0.0.1', () => probe.close(() => resolveFree(true)));
    });
    if (free) return port;
  }
  fail('nenhuma porta local livre encontrada.');
}

async function openStudio(dir) {
  const project = loadProject(dir);
  renderProject(project, dir);
  const stateFile = join(dir, '.postsky-studio.json');
  if (existsSync(stateFile)) {
    try {
      const state = JSON.parse(readFileSync(stateFile, 'utf8'));
      process.kill(state.pid, 0);
      console.log(state.url);
      return;
    } catch { /* servidor anterior encerrou */ }
  }
  const port = await findPort(Number(arg('--port', 43110)));
  const token = randomBytes(18).toString('hex');
  const url = `http://127.0.0.1:${port}/?token=${token}`;
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), 'serve', dir, '--port', String(port), '--token', token], {
    detached: true,
    stdio: 'ignore'
  });
  child.unref();
  writeFileSync(stateFile, JSON.stringify({ pid: child.pid, port, token, url, startedAt: new Date().toISOString() }, null, 2));
  console.log(url);
}

if (command === 'init') {
  const dir = safeProjectDir(targetArg);
  const file = projectPath(dir);
  if (existsSync(file)) fail(`${basename(file)} já existe; nada foi sobrescrito.`);
  saveProject(sampleProject(arg('--title', 'Post Sky Studio')), dir);
  console.log(file);
} else if (command === 'render') {
  const dir = safeProjectDir(targetArg);
  console.log(renderProject(loadProject(dir), dir));
} else if (command === 'open') {
  await openStudio(safeProjectDir(targetArg));
} else if (command === 'serve') {
  const dir = safeProjectDir(targetArg);
  startServer(dir, Number(arg('--port', 43110)), arg('--token') || fail('token ausente'));
} else {
  console.log(`Uso:
  node studio.mjs init <pasta> [--title "Título"]
  node studio.mjs render <pasta>
  node studio.mjs open <pasta>
`);
}
