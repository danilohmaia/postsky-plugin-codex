(() => {
  'use strict';

  const token = new URLSearchParams(location.search).get('token');
  const colorKeys = ['background', 'surface', 'text', 'muted', 'accent', 'highlight'];
  const state = { project: null, slideIndex: 0, elementId: null, scale: 1, saveTimer: null, saving: false };
  const $ = (selector) => document.querySelector(selector);
  const els = {
    title: $('#document-title'), save: $('#save-status'), filmstrip: $('#filmstrip'), count: $('#slide-count'),
    stage: $('#stage'), stageShell: $('#stage-shell'), name: $('#current-name'), size: $('#current-size'),
    theme: $('#theme-controls'), form: $('#element-form'), empty: $('#element-empty'), selection: $('#selection-label'),
    currentDownload: $('#download-current'), allDownload: $('#download-all'), toast: $('#toast')
  };

  async function api(path, options = {}) {
    const response = await fetch(`${path}${path.includes('?') ? '&' : '?'}token=${encodeURIComponent(token || '')}`, {
      ...options,
      headers: { 'content-type': 'application/json', 'x-postsky-token': token || '', ...(options.headers || {}) }
    });
    if (!response.ok) {
      let message = `Erro ${response.status}`;
      try { message = (await response.json()).error || message; } catch { /* texto sem JSON */ }
      throw new Error(message);
    }
    return response.json();
  }

  function color(value, fallback = 'text') {
    const key = value || fallback;
    return state.project.theme[key] || key;
  }

  function currentSlide() { return state.project.slides[state.slideIndex]; }
  function currentElement() { return currentSlide()?.elements.find((item) => item.id === state.elementId) || null; }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function escape(value = '') { const div = document.createElement('div'); div.textContent = value; return div.innerHTML; }

  function makeSlideElement(element, interactive = true) {
    const node = element.type === 'image' ? document.createElement('img') : document.createElement('div');
    node.className = `slide-element ${element.type}${interactive && element.id === state.elementId ? ' selected' : ''}`;
    node.dataset.elementId = element.id;
    Object.assign(node.style, {
      left: `${element.x || 0}px`, top: `${element.y || 0}px`, width: `${element.width || 0}px`, height: `${element.height || 0}px`,
      transform: `rotate(${element.rotation || 0}deg)`, opacity: element.opacity ?? 1, zIndex: element.zIndex || 1
    });
    if (element.type === 'text') {
      node.textContent = element.content || '';
      Object.assign(node.style, {
        color: color(element.color), fontSize: `${element.fontSize || 32}px`, fontWeight: element.fontWeight || 400,
        lineHeight: element.lineHeight || 1.15, textAlign: element.align || 'left', letterSpacing: `${element.letterSpacing || 0}px`,
        fontFamily: state.project.theme.fontFamily || 'Inter, Arial, sans-serif'
      });
    } else if (element.type === 'shape') {
      node.style.background = color(element.fill, 'surface');
      node.style.borderRadius = `${element.radius || 0}px`;
    } else {
      node.src = `/project/${encodeURI(element.src)}?token=${encodeURIComponent(token || '')}`;
      node.alt = '';
      node.draggable = false;
      node.style.objectFit = element.fit || 'cover';
      node.style.borderRadius = `${element.radius || 0}px`;
    }
    if (interactive) {
      node.setAttribute('role', 'button');
      node.tabIndex = 0;
      node.setAttribute('aria-label', `${element.type === 'text' ? 'Texto' : 'Elemento'} ${element.id}`);
      node.addEventListener('click', (event) => { event.stopPropagation(); selectElement(element.id); });
      node.addEventListener('pointerdown', startDrag);
    }
    return node;
  }

  function applySlideSurface(surface, slide, scale = 1) {
    const { width, height } = state.project.canvas;
    surface.replaceChildren();
    Object.assign(surface.style, {
      width: `${width}px`, height: `${height}px`, transform: `scale(${scale})`,
      backgroundColor: color(slide.background?.color, 'background'),
      backgroundImage: slide.background?.image ? `url('/project/${encodeURI(slide.background.image)}?token=${encodeURIComponent(token || '')}')` : 'none',
      backgroundSize: 'cover', backgroundPosition: 'center', fontFamily: state.project.theme.fontFamily || 'Inter, Arial, sans-serif'
    });
    slide.elements.forEach((element) => surface.append(makeSlideElement(element, surface === els.stage)));
  }

  function fitStage() {
    if (!state.project) return;
    const { width, height } = state.project.canvas;
    const availableWidth = Math.max(280, els.stageShell.clientWidth - 56);
    const availableHeight = Math.max(360, els.stageShell.clientHeight - 56);
    state.scale = Math.min(availableWidth / width, availableHeight / height, 0.62);
    els.stageShell.style.setProperty('--stage-width', `${width * state.scale}px`);
    els.stageShell.style.setProperty('--stage-height', `${height * state.scale}px`);
    els.stage.style.transform = `scale(${state.scale})`;
    els.stage.style.margin = `${(height * state.scale - height) / 2}px ${(width * state.scale - width) / 2}px`;
  }

  function renderStage(updateInspector = true) {
    const slide = currentSlide();
    applySlideSurface(els.stage, slide, state.scale);
    els.name.textContent = slide.name || `Slide ${state.slideIndex + 1}`;
    els.size.textContent = `${state.project.canvas.width} × ${state.project.canvas.height} px`;
    if (updateInspector) renderInspector();
  }

  function renderFilmstrip() {
    els.filmstrip.replaceChildren();
    els.count.textContent = state.project.slides.length;
    const scale = 96 / state.project.canvas.width;
    state.project.slides.forEach((slide, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `thumb-button${index === state.slideIndex ? ' active' : ''}`;
      button.setAttribute('aria-label', `Abrir slide ${index + 1}: ${slide.name || ''}`);
      const frame = document.createElement('span'); frame.className = 'thumb-frame';
      const number = document.createElement('span'); number.className = 'thumb-number'; number.textContent = index + 1;
      const canvas = document.createElement('span'); canvas.className = 'thumb-canvas';
      applySlideSurface(canvas, slide, scale);
      frame.append(number, canvas);
      const label = document.createElement('span'); label.className = 'thumb-label'; label.textContent = slide.name || `Slide ${index + 1}`;
      button.append(frame, label);
      button.addEventListener('click', () => { state.slideIndex = index; state.elementId = null; render(); });
      els.filmstrip.append(button);
    });
  }

  function renderThemeControls() {
    els.theme.replaceChildren();
    colorKeys.forEach((key) => {
      const label = document.createElement('label'); label.className = 'color-field';
      label.innerHTML = `<input type="color" value="${escape(state.project.theme[key] || '#000000')}" aria-label="Cor ${key}"><span>${key}</span>`;
      label.querySelector('input').addEventListener('input', (event) => {
        state.project.theme[key] = event.target.value.toUpperCase();
        markChanged(); renderStage(false); renderFilmstrip();
      });
      els.theme.append(label);
    });
  }

  function field(label, name, value, type = 'number', extra = '') {
    return `<label class="field"><span>${label}</span><input name="${name}" type="${type}" value="${escape(value)}" ${extra}></label>`;
  }

  function renderInspector() {
    const element = currentElement();
    els.empty.hidden = Boolean(element); els.form.hidden = !element;
    els.selection.textContent = element ? element.id : 'Nenhum elemento';
    if (!element) { els.form.replaceChildren(); return; }
    const colorOptions = colorKeys.map((key) => `<option value="${key}" ${element.color === key || element.fill === key ? 'selected' : ''}>${key}</option>`).join('');
    const stylePart = element.type === 'text' ? `
      <label class="field"><span>Texto</span><textarea name="content">${escape(element.content || '')}</textarea></label>
      <div class="field-grid">${field('Tamanho', 'fontSize', element.fontSize || 32)}${field('Peso', 'fontWeight', element.fontWeight || 400)}</div>
      <label class="field"><span>Cor</span><select name="color">${colorOptions}<option value="custom">Hex personalizado</option></select></label>
      ${field('Cor hexadecimal', 'customColor', /^#/.test(element.color || '') ? element.color : '#FFFFFF', 'color')}
      <label class="field"><span>Alinhamento</span><select name="align"><option value="left">Esquerda</option><option value="center">Centro</option><option value="right">Direita</option></select></label>` : element.type === 'shape' ? `
      <label class="field"><span>Cor</span><select name="fill">${colorOptions}<option value="custom">Hex personalizado</option></select></label>
      ${field('Cor hexadecimal', 'customFill', /^#/.test(element.fill || '') ? element.fill : '#E31B23', 'color')}` : `
      <label class="field"><span>Encaixe da imagem</span><select name="fit"><option value="cover">Preencher</option><option value="contain">Conter</option></select></label>`;
    els.form.innerHTML = `${stylePart}<div class="field-grid">${field('X', 'x', element.x || 0)}${field('Y', 'y', element.y || 0)}${field('Largura', 'width', element.width || 0)}${field('Altura', 'height', element.height || 0)}</div><p class="helper">As alterações são salvas automaticamente e também atualizam os HTMLs.</p>`;
    if (element.type === 'text') els.form.elements.align.value = element.align || 'left';
    if (element.type === 'image') els.form.elements.fit.value = element.fit || 'cover';
    els.form.oninput = handleFormInput;
  }

  function handleFormInput(event) {
    const element = currentElement(); if (!element) return;
    const name = event.target.name;
    if (['x', 'y', 'width', 'height', 'fontSize', 'fontWeight'].includes(name)) element[name] = Number(event.target.value);
    else if (name === 'color') element.color = event.target.value === 'custom' ? els.form.elements.customColor.value : event.target.value;
    else if (name === 'customColor') element.color = event.target.value;
    else if (name === 'fill') element.fill = event.target.value === 'custom' ? els.form.elements.customFill.value : event.target.value;
    else if (name === 'customFill') element.fill = event.target.value;
    else element[name] = event.target.value;
    markChanged(); renderStage(false); renderFilmstrip();
  }

  function selectElement(id) { state.elementId = id; renderStage(); }

  function startDrag(event) {
    event.preventDefault(); event.stopPropagation();
    const element = currentSlide().elements.find((item) => item.id === event.currentTarget.dataset.elementId);
    if (!element) return;
    state.elementId = element.id; renderInspector();
    const start = { x: event.clientX, y: event.clientY, elementX: element.x || 0, elementY: element.y || 0 };
    let moved = false;
    const move = (moveEvent) => {
      moved = true;
      const maxX = state.project.canvas.width - (element.width || 0);
      const maxY = state.project.canvas.height - (element.height || 0);
      element.x = Math.round(clamp(start.elementX + (moveEvent.clientX - start.x) / state.scale, 0, maxX));
      element.y = Math.round(clamp(start.elementY + (moveEvent.clientY - start.y) / state.scale, 0, maxY));
      renderStage();
    };
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      if (moved) { markChanged(); renderFilmstrip(); }
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up, { once: true });
  }

  function markChanged() {
    els.save.className = 'save-status'; els.save.textContent = 'Alterações pendentes';
    clearTimeout(state.saveTimer); state.saveTimer = setTimeout(save, 450);
  }

  async function save() {
    if (state.saving) { state.saveTimer = setTimeout(save, 300); return; }
    state.saving = true; els.save.textContent = 'Salvando...';
    try {
      await api('/api/project', { method: 'POST', body: JSON.stringify(state.project) });
      els.save.className = 'save-status saved'; els.save.textContent = 'Salvo automaticamente';
    } catch (error) {
      els.save.className = 'save-status error'; els.save.textContent = 'Falha ao salvar'; showToast(error.message);
    } finally { state.saving = false; }
  }

  function render() { renderFilmstrip(); renderStage(); }

  function showToast(message) {
    els.toast.textContent = message; els.toast.classList.add('show');
    clearTimeout(showToast.timer); showToast.timer = setTimeout(() => els.toast.classList.remove('show'), 3500);
  }

  async function drawImage(ctx, src, box) {
    const image = new Image(); image.crossOrigin = 'anonymous';
    await new Promise((resolveImage, reject) => { image.onload = resolveImage; image.onerror = reject; image.src = `/project/${encodeURI(src)}?token=${encodeURIComponent(token || '')}`; });
    ctx.save(); ctx.globalAlpha = box.opacity ?? 1;
    const fit = box.fit || 'cover'; const sourceRatio = image.width / image.height; const targetRatio = box.width / box.height;
    let sx = 0, sy = 0, sw = image.width, sh = image.height;
    if (fit === 'cover') { if (sourceRatio > targetRatio) { sw = image.height * targetRatio; sx = (image.width - sw) / 2; } else { sh = image.width / targetRatio; sy = (image.height - sh) / 2; } }
    ctx.drawImage(image, sx, sy, sw, sh, box.x, box.y, box.width, box.height); ctx.restore();
  }

  function wrapLines(ctx, text, maxWidth) {
    const lines = [];
    for (const paragraph of String(text || '').split('\n')) {
      const words = paragraph.split(/\s+/); let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; } else line = test;
      }
      lines.push(line);
    }
    return lines;
  }

  async function slideBlob(slide) {
    const canvas = document.createElement('canvas'); canvas.width = state.project.canvas.width; canvas.height = state.project.canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color(slide.background?.color, 'background'); ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (slide.background?.image) await drawImage(ctx, slide.background.image, { x: 0, y: 0, width: canvas.width, height: canvas.height, fit: 'cover' });
    for (const element of [...slide.elements].sort((a, b) => (a.zIndex || 1) - (b.zIndex || 1))) {
      ctx.save(); ctx.globalAlpha = element.opacity ?? 1;
      if (element.rotation) { const cx = element.x + element.width / 2; const cy = element.y + element.height / 2; ctx.translate(cx, cy); ctx.rotate(element.rotation * Math.PI / 180); ctx.translate(-cx, -cy); }
      if (element.type === 'shape') {
        ctx.fillStyle = color(element.fill, 'surface');
        if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(element.x, element.y, element.width, element.height, element.radius || 0); ctx.fill(); }
        else ctx.fillRect(element.x, element.y, element.width, element.height);
      } else if (element.type === 'image') await drawImage(ctx, element.src, element);
      else {
        const fontSize = element.fontSize || 32; const lineHeight = fontSize * (element.lineHeight || 1.15);
        ctx.fillStyle = color(element.color); ctx.font = `${element.fontWeight || 400} ${fontSize}px ${state.project.theme.fontFamily || 'Arial, sans-serif'}`;
        ctx.textBaseline = 'top'; ctx.textAlign = element.align || 'left';
        const anchorX = element.align === 'center' ? element.x + element.width / 2 : element.align === 'right' ? element.x + element.width : element.x;
        wrapLines(ctx, element.content, element.width).forEach((line, index) => {
          if (index * lineHeight + lineHeight <= element.height + 1) ctx.fillText(line, anchorX, element.y + index * lineHeight);
        });
      }
      ctx.restore();
    }
    return new Promise((resolveBlob) => canvas.toBlob(resolveBlob, 'image/png'));
  }

  function download(blob, filename) {
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = filename; link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }

  const crcTable = (() => { const table = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; } return table; })();
  function crc32(bytes) { let crc = 0xffffffff; for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8); return (crc ^ 0xffffffff) >>> 0; }
  function u16(value) { return [value & 255, (value >>> 8) & 255]; }
  function u32(value) { return [value & 255, (value >>> 8) & 255, (value >>> 16) & 255, (value >>> 24) & 255]; }
  function zip(files) {
    const encoder = new TextEncoder(); const local = []; const central = []; let offset = 0;
    files.forEach(({ name, bytes }) => {
      const filename = encoder.encode(name); const crc = crc32(bytes);
      const header = new Uint8Array([80,75,3,4,20,0,0,0,0,0,0,0,0,0,...u32(crc),...u32(bytes.length),...u32(bytes.length),...u16(filename.length),0,0,...filename]);
      local.push(header, bytes);
      central.push(new Uint8Array([80,75,1,2,20,0,20,0,0,0,0,0,0,0,0,0,...u32(crc),...u32(bytes.length),...u32(bytes.length),...u16(filename.length),0,0,0,0,0,0,0,0,0,0,0,...u32(offset),...filename]));
      offset += header.length + bytes.length;
    });
    const centralSize = central.reduce((sum, part) => sum + part.length, 0);
    const end = new Uint8Array([80,75,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(centralSize),...u32(offset),0,0]);
    return new Blob([...local, ...central, end], { type: 'application/zip' });
  }

  async function exportCurrent() {
    els.currentDownload.disabled = true; showToast('Gerando PNG...');
    try { download(await slideBlob(currentSlide()), `slide-${String(state.slideIndex + 1).padStart(2, '0')}.png`); showToast('Slide baixado.'); }
    catch (error) { showToast(`Falha na exportação: ${error.message}`); }
    finally { els.currentDownload.disabled = false; }
  }

  async function exportAll() {
    els.allDownload.disabled = true; showToast('Gerando imagens do carrossel...');
    try {
      const files = [];
      for (let index = 0; index < state.project.slides.length; index++) {
        const blob = await slideBlob(state.project.slides[index]);
        files.push({ name: `slide-${String(index + 1).padStart(2, '0')}.png`, bytes: new Uint8Array(await blob.arrayBuffer()) });
      }
      download(zip(files), `${state.project.slug || 'postsky-carrossel'}.zip`); showToast('ZIP exportado.');
    } catch (error) { showToast(`Falha na exportação: ${error.message}`); }
    finally { els.allDownload.disabled = false; }
  }

  async function init() {
    if (!token) { els.save.className = 'save-status error'; els.save.textContent = 'Link inválido'; return; }
    try {
      state.project = await api('/api/project');
      els.title.textContent = state.project.title || 'Carrossel';
      els.save.textContent = 'Salvo automaticamente'; els.save.className = 'save-status saved';
      els.currentDownload.disabled = false; els.allDownload.disabled = false;
      renderThemeControls(); fitStage(); render();
    } catch (error) { els.save.className = 'save-status error'; els.save.textContent = 'Falha ao abrir'; showToast(error.message); }
  }

  els.stage.addEventListener('click', () => { state.elementId = null; renderStage(); });
  els.stage.addEventListener('keydown', (event) => {
    const element = currentElement(); if (!element || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault(); const amount = event.shiftKey ? 10 : 1;
    if (event.key === 'ArrowUp') element.y -= amount; if (event.key === 'ArrowDown') element.y += amount;
    if (event.key === 'ArrowLeft') element.x -= amount; if (event.key === 'ArrowRight') element.x += amount;
    element.x = clamp(element.x, 0, state.project.canvas.width - element.width); element.y = clamp(element.y, 0, state.project.canvas.height - element.height);
    markChanged(); renderStage(); renderFilmstrip();
  });
  els.currentDownload.addEventListener('click', exportCurrent); els.allDownload.addEventListener('click', exportAll);
  window.addEventListener('resize', () => { fitStage(); renderStage(); });
  window.addEventListener('beforeunload', () => { if (state.saveTimer) save(); });
  init();
})();
