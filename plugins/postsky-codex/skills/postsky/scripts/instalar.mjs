#!/usr/bin/env node

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = dirname(fileURLToPath(import.meta.url));
const skillDir = dirname(scriptsDir);
const workDir = process.cwd();
const motorDir = join(workDir, '.postsky-motor');

if (Number(process.versions.node.split('.')[0]) < 18) {
  console.error(`Post Sky requer Node 18 ou superior. Encontrado: ${process.versions.node}`);
  process.exit(1);
}

mkdirSync(motorDir, { recursive: true });
for (const name of ['auditor.mjs', 'imagem.mjs', 'segredos.mjs', 'studio.mjs']) {
  cpSync(join(scriptsDir, name), join(motorDir, name));
}
cpSync(join(skillDir, 'assets', 'studio'), join(motorDir, 'studio'), { recursive: true });
cpSync(join(skillDir, 'assets', 'kit'), join(motorDir, 'kit'), { recursive: true });
writeFileSync(
  join(motorDir, 'package.json'),
  JSON.stringify({ name: 'postsky-motor', private: true, type: 'module' }, null, 2)
);

for (const relative of [
  'marca/inspiracoes',
  'conteudo/carrosseis',
  'conteudo/reels',
  'pesquisa/swipe',
  'pesquisa/bruto'
]) {
  mkdirSync(join(workDir, relative), { recursive: true });
}

const gitignorePath = join(workDir, '.gitignore');
const gitignore = existsSync(gitignorePath) ? readFileSync(gitignorePath, 'utf8') : '';
const protectedLines = ['.env', '.postsky-chaves.json', '.postsky-motor/', 'node_modules/'];
const missing = protectedLines.filter((line) => !gitignore.split('\n').includes(line));
if (missing.length) {
  const separator = gitignore && !gitignore.endsWith('\n') ? '\n' : '';
  writeFileSync(gitignorePath, `${gitignore}${separator}${missing.join('\n')}\n`);
}

mkdirSync(join(workDir, 'marca'), { recursive: true });
for (const name of ['marca.css', 'marca.md']) {
  const target = join(workDir, 'marca', name);
  if (!existsSync(target)) cpSync(join(skillDir, 'assets', 'modelos', name), target);
}

if (!existsSync(join(motorDir, 'node_modules', 'playwright'))) {
  console.log('Post Sky: instalando o navegador de auditoria (primeira execução)...');
  try {
    execSync('npm install playwright --no-audit --no-fund', { cwd: motorDir, stdio: 'inherit' });
    execSync('npx playwright install chromium', { cwd: motorDir, stdio: 'inherit' });
  } catch {
    console.error('Não foi possível instalar o Playwright. Rode npm install playwright e npx playwright install chromium em .postsky-motor/.');
    process.exit(1);
  }
}

console.log('Post Sky pronto. Motor local em .postsky-motor/.');
