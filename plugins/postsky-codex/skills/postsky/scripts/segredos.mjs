/* ============================================================
   segredos.mjs — leitura de chave de API

   Duas fontes possíveis, nesta ordem, e nenhuma sobrescreve o
   que já veio do ambiente (variável exportada no shell manda
   mais que arquivo em disco):

     1. .env                    na pasta de trabalho
     2. .postsky-chaves.json    na pasta de trabalho

   Este arquivo só LÊ. Quem grava é a conversa de configuração,
   com o usuário presente. E nada aqui imprime valor de chave:
   segredo que aparece em log vaza para transcrição e histórico.
   ============================================================ */

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function parLinha(linha) {
  const m = /^\s*([\w.]+)\s*=\s*(.*)?\s*$/.exec(linha);
  if (!m) return null;
  const chave = m[1];
  const valor = (m[2] ?? '').trim().replace(/^(['"])(.*)\1$/, '$2');
  return [chave, valor];
}

function doEnv(base) {
  const arquivo = join(base, '.env');
  if (!existsSync(arquivo)) return;
  for (const linha of readFileSync(arquivo, 'utf8').split('\n')) {
    const par = parLinha(linha);
    if (par && !(par[0] in process.env)) process.env[par[0]] = par[1];
  }
}

function doJson(base) {
  const arquivo = join(base, '.postsky-chaves.json');
  if (!existsSync(arquivo)) return;
  try {
    const dados = JSON.parse(readFileSync(arquivo, 'utf8'));
    for (const [k, v] of Object.entries(dados)) {
      if (typeof v === 'string' && !(k in process.env)) process.env[k] = v;
    }
  } catch {
    /* arquivo corrompido: segue sem ele. Quem chama trata como chave ausente. */
  }
}

/** Popula process.env a partir dos arquivos de chave, se existirem. */
export function carregarSegredos(base = process.cwd()) {
  doEnv(base);
  doJson(base);
}

/** Últimos 4 caracteres, para confirmar sem expor. */
export function final4(valor) {
  return valor && valor.length >= 4 ? valor.slice(-4) : '????';
}
