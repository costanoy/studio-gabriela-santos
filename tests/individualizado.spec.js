// Testes da seção "Protocolo individualizado", dos cursos e dos depoimentos novos (alterações da dona, dez/2026).
// Escritos pelo contrato de .auditoria/planos/alteracoes-dona.md (seções 3.1 e 3.2).
// Rodam nos 3 projetos do site (desktop, iphone-webkit, iphone-chromium).
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const JSON_PADRAO = JSON.parse(fs.readFileSync(path.join(ROOT, 'dados/site.padrao.json'), 'utf8'));
const IND = JSON_PADRAO.home.individualizado;
const CURSOS = JSON_PADRAO.home.cursos.itens;
const DEPS = JSON_PADRAO.home.depoimentos.itens;

const isMobile = (ti) => ti.project.name.startsWith('iphone');
const isChromium = (browserName) => browserName === 'chromium';

// ---------- ajudantes copiados dos outros arquivos de teste (não são exportados) ----------
async function stats(page, buf) {
  return page.evaluate(async (b64) => {
    const bin = atob(b64); const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    const bmp = await createImageBitmap(new Blob([arr], { type: 'image/png' }));
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const x = c.getContext('2d'); x.drawImage(bmp, 0, 0, 64, 64);
    const d = x.getImageData(0, 0, 64, 64).data; let s = 0, s2 = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; s += l; s2 += l * l; n++; }
    const m = s / n; return { mean: m, sd: Math.sqrt(Math.max(0, s2 / n - m * m)) };
  }, buf.toString('base64'));
}

const imgOk = (page, p) => page.evaluate((u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i.naturalWidth); i.onerror = () => r(0); i.src = u; }), p);

/** Mede bytes da primeira carga e de mp4 (só Chromium). Com `devagar`, rola a página inteira aos poucos antes de medir. */
async function medeRede(page, url, devagar) {
  const cdp = await page.context().newCDPSession(page); await cdp.send('Network.enable');
  const urls = {}; let total = 0; let mp4 = 0;
  cdp.on('Network.requestWillBeSent', (e) => { urls[e.requestId] = e.request.url; });
  cdp.on('Network.loadingFinished', (e) => { if (!(urls[e.requestId] || '').split('?')[0].endsWith('.mp4')) total += e.encodedDataLength; });
  cdp.on('Network.dataReceived', (e) => { if ((urls[e.requestId] || '').split('?')[0].endsWith('.mp4')) { mp4 += e.dataLength; total += e.dataLength; } });
  await page.goto(url); await page.waitForLoadState('networkidle');
  if (devagar) {
    const altura = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= altura; y += 400) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(120); }
    await page.waitForTimeout(1500);
  }
  await page.waitForTimeout(2500);
  return { total, mp4 };
}

function cinza32(arquivo, ate) {
  let filtro = 'scale=32:32:flags=area,format=gray';
  if (/\.mp4$/i.test(arquivo)) {
    const alt = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=height', '-of', 'csv=p=0', arquivo]).toString().trim());
    filtro = `scale=32:32:flags=area:in_color_matrix=${alt >= 720 ? 'bt709' : 'bt601'}:in_range=tv:out_range=pc,format=rgb24,format=gray`;
  }
  const args = ['-v', 'error', ...(ate ? ['-ss', String(ate)] : []), '-i', arquivo, '-frames:v', '1', '-vf', filtro, '-f', 'rawvideo', '-'];
  return execFileSync('ffmpeg', args, { maxBuffer: 1 << 20 });
}
function diferenca(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
  return s / a.length;
}
function temFfmpeg() {
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); execFileSync('ffprobe', ['-version'], { stdio: 'ignore' }); return true; } catch (_) { return false; }
}

const SEC = '#individualizado';

// ===========================================================================
// Seção
// ===========================================================================
test.describe('Protocolo individualizado: seção', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/index.html'); });

  test('IND01 a seção existe, depois de Resultados e antes de Cursos', async ({ page }) => {
    await expect(page.locator(SEC)).toHaveCount(1);
    const ordem = await page.evaluate(() => {
      const pos = (id) => document.getElementById(id);
      const a = pos('resultados'), b = pos('individualizado'), c = pos('cursos');
      return { ra: !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING), rc: !!(b.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING) };
    });
    expect(ordem).toEqual({ ra: true, rc: true });
    await expect(page.locator(SEC)).toHaveClass(/reveal/);
  });

  test('IND02 título, rótulo e frase de apoio vêm do JSON', async ({ page }) => {
    await expect(page.locator(SEC + ' h2')).toHaveText(IND.titulo);
    await expect(page.locator(SEC + ' .rotulo')).toHaveText(IND.rotulo);
    await expect(page.locator(SEC + ' .ind-apoio')).toHaveText(IND.texto);
  });

  test('IND03 um figure por item, na ordem do JSON, com a legenda certa', async ({ page }) => {
    const figs = page.locator(SEC + ' figure.ind-item');
    await expect(figs).toHaveCount(IND.itens.length);
    expect(await figs.evaluateAll((l) => l.map((f) => f.getAttribute('data-tipo')))).toEqual(IND.itens.map((i) => i.tipo));
    for (let i = 0; i < IND.itens.length; i++) {
      const leg = figs.nth(i).locator('figcaption.ind-legenda');
      if (IND.itens[i].rotulo) await expect(leg).toHaveText(IND.itens[i].rotulo);
      else await expect(leg).toHaveCount(0);
    }
  });

  test('IND04 fotos: lazy, com largura, altura e alt; e todas abrem', async ({ page }) => {
    const imgs = page.locator(SEC + ' img');
    const n = await imgs.count();
    expect(n).toBe(IND.itens.filter((i) => i.tipo === 'foto').length);
    for (let i = 0; i < n; i++) {
      const im = imgs.nth(i);
      await expect(im).toHaveAttribute('loading', 'lazy');
      expect(await im.getAttribute('width')).toBeTruthy();
      expect(await im.getAttribute('height')).toBeTruthy();
      expect(((await im.getAttribute('alt')) || '').trim().length).toBeGreaterThan(0);
    }
    // O carregamento preguiçoso do WebKit do Playwright não dispara (nem nas fotos de Resultados). Por isso a abertura do
    // arquivo é conferida carregando o endereço de cada foto à parte, e nenhuma imagem pode estar "completa" e quebrada.
    for (let i = 0; i < n; i++) {
      const src = await imgs.nth(i).evaluate((e) => e.currentSrc || e.src);
      expect(await imgOk(page, src), 'foto não abre: ' + src).toBeGreaterThan(0);
    }
    await imgs.evaluateAll((l) => l.forEach((e) => e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })));
    await page.waitForTimeout(1500);
    expect(await imgs.evaluateAll((l) => l.filter((e) => e.complete && e.naturalWidth === 0).length)).toBe(0);
  });

  test('IND05 etiquetas Antes e Depois só nas fotos marcadas, nunca nos vídeos', async ({ page }) => {
    const figs = page.locator(SEC + ' figure.ind-item');
    for (let i = 0; i < IND.itens.length; i++) {
      const item = IND.itens[i];
      if (item.tipo === 'foto' && item.antes_depois) {
        await expect(figs.nth(i).locator('.ba-etq.ind-antes')).toHaveText('Antes');
        await expect(figs.nth(i).locator('.ba-etq.ind-depois')).toHaveText('Depois');
      } else {
        await expect(figs.nth(i).locator('.ba-etq')).toHaveCount(0);
      }
    }
    await expect(page.locator(SEC + ' figure[data-tipo="video"] .ba-etq')).toHaveCount(0);
  });

  test('IND06 vídeos: poster carrega, playsinline, preload none, sem autoplay e sem tela preta antes do play', async ({ page }) => {
    const vids = page.locator(SEC + ' video');
    const n = await vids.count();
    expect(n).toBe(IND.itens.filter((i) => i.tipo === 'video').length);
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      const v = vids.nth(i);
      await v.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const poster = await v.getAttribute('poster'); expect(poster).toBeTruthy();
      expect(await imgOk(page, poster), 'poster não carrega: ' + poster).toBeGreaterThan(0);
      expect(await v.getAttribute('playsinline')).not.toBeNull();
      expect(await v.getAttribute('preload')).toBe('none');
      expect(await v.getAttribute('autoplay')).toBeNull();
      await page.waitForTimeout(1200);
      const st = await stats(page, await v.screenshot());
      console.log(`IND video ${i} antes do play: média ${st.mean.toFixed(1)} desvio ${st.sd.toFixed(1)}`);
      expect(st.mean, 'tela preta antes do play').toBeGreaterThan(25);
      expect(st.sd).toBeGreaterThan(10);
    }
  });

  test('IND07 o canto superior do vídeo recebe o toque (nenhuma camada por cima)', async ({ page }) => {
    const v = page.locator(SEC + ' video').first();
    await v.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(300);
    const r = await v.evaluate((el) => { const b = el.getBoundingClientRect(); const e = document.elementFromPoint(b.left + 14, b.top + 14); return { tag: e && e.tagName, ehVideo: e === el }; });
    console.log('IND07', JSON.stringify(r));
    expect(r.ehVideo).toBe(true);
  });

  test('IND08 o poster é o primeiro quadro do mp4 (diferença até 5/255)', async ({}, ti) => {
    test.skip(ti.project.name !== 'desktop', 'basta uma vez');
    test.skip(!temFfmpeg(), 'ffmpeg não instalado');
    for (const it of IND.itens.filter((i) => i.tipo === 'video')) {
      const d = diferenca(cinza32(path.join(ROOT, it.poster)), cinza32(path.join(ROOT, it.arquivo)));
      console.log('IND08', it.id, 'diferença poster x quadro 0 =', d.toFixed(1));
      expect(d, it.id).toBeLessThanOrEqual(5);
    }
  });

  test('IND09 tocar pelo botão toca o vídeo, o botão some; pausar traz o botão de volta', async ({ page }) => {
    const v = page.locator(SEC + ' video').first();
    await v.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(400);
    const ov = page.locator(SEC + ' figure[data-tipo="video"]').first().locator('button.video-play');
    await ov.click();
    const played = await v.evaluate((el) => new Promise((res) => {
      const t0 = Date.now();
      const tick = () => { if (el.currentTime > 0.3 && !el.paused) res(true); else if (Date.now() - t0 > 15000) res(false); else setTimeout(tick, 100); };
      tick();
    }));
    const info = await v.evaluate((e) => ({ err: e.error && e.error.code, rs: e.readyState, t: e.currentTime, w: e.videoWidth }));
    expect(played, JSON.stringify(info)).toBe(true);
    await expect(ov).toBeHidden();
    await v.evaluate((e) => e.pause());
    await expect(ov).toBeVisible();
  });

  test('IND10 botão de WhatsApp no fim da seção', async ({ page }) => {
    const a = page.locator('#individualizado-cta');
    await expect(a).toHaveAttribute('href', /^https:\/\/wa\.me\/5562984141116/);
    await expect(a).toHaveAttribute('target', '_blank');
    expect(await a.getAttribute('rel')).toContain('noopener');
    await expect(a).toHaveText(JSON_PADRAO.home.hero.botao_principal);
  });

  test('IND11 celular: a fileira rola de lado, o contador acompanha e a página não estoura', async ({ page }, ti) => {
    test.skip(!isMobile(ti), 'só celular');
    const n = IND.itens.length;
    const grid = page.locator('#individualizado-grid');
    await grid.evaluate((g) => g.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(500);
    const m = await grid.evaluate((g) => ({ sw: g.scrollWidth, cw: g.clientWidth }));
    expect(m.sw).toBeGreaterThan(m.cw);
    const contador = page.locator('.carrossel-contador[data-grid="individualizado-grid"]');
    await expect(contador).toHaveText(`1 de ${n}`);
    await page.locator(SEC + ' button[onclick*="scrollByCard(\'individualizado-grid\', 1)"]').click({ force: true });
    await expect.poll(() => grid.evaluate((g) => g.scrollLeft), { timeout: 4000 }).toBeGreaterThan(10);
    await expect(contador).toHaveText(`2 de ${n}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  });

  test('IND12 desktop: sem setas e sem rolagem lateral na fileira', async ({ page }, ti) => {
    test.skip(isMobile(ti), 'só desktop');
    const grid = page.locator('#individualizado-grid');
    await grid.scrollIntoViewIfNeeded();
    await expect(page.locator(SEC + ' .carrossel-ctl')).toBeHidden();
    const m = await grid.evaluate((g) => ({ sw: g.scrollWidth, cw: g.clientWidth }));
    expect(m.sw).toBeLessThanOrEqual(m.cw + 1);
  });
});

// ===========================================================================
// Peso
// ===========================================================================
test.describe('Protocolo individualizado: peso da home', () => {
  test('IND13 nenhum byte de mp4 sem play, mesmo rolando a página inteira devagar', async ({ page, browserName }) => {
    test.skip(!isChromium(browserName), 'medição via CDP só no Chromium');
    const r = await medeRede(page, '/index.html', true);
    console.log('IND13 bytes de mp4 sem play =', r.mp4);
    expect(r.mp4).toBe(0);
  });

  test('IND14 primeira carga da home de 1,5 MB ou menos', async ({ page, browserName }) => {
    test.skip(!isChromium(browserName), 'medição via CDP só no Chromium');
    const r = await medeRede(page, '/index.html');
    console.log('IND14 peso da primeira carga =', Math.round(r.total / 1024), 'KB');
    expect(r.total).toBeLessThanOrEqual(1.5 * 1024 * 1024);
  });

  test('IND15 o HTML da home tem 120 KB ou menos', async ({ request }) => {
    const corpo = await (await request.get('/')).body();
    console.log('IND15 HTML =', Math.round(corpo.length / 1024), 'KB');
    expect(corpo.length).toBeLessThanOrEqual(120 * 1024);
  });
});

// ===========================================================================
// Cursos
// ===========================================================================
test.describe('Cursos (8 horas e curso novo)', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/index.html'); });

  test('IND16 há 3 cursos, títulos na ordem do JSON, todos com "Carga horária: 8 horas"', async ({ page }) => {
    await expect(page.locator('.curso')).toHaveCount(3);
    expect(await page.locator('.curso h3').allTextContents()).toEqual(CURSOS.map((c) => c.titulo));
    const cargas = await page.locator('.curso-carga').allTextContents();
    expect(cargas.length).toBe(3);
    for (const c of cargas) expect(c.trim()).toBe('Carga horária: 8 horas');
  });

  test('IND17 o curso do Método não fala mais de ventosa', async ({ page }) => {
    const t = await page.locator('#curso-metodo').evaluate((e) => e.textContent);
    expect(t.toLowerCase()).not.toContain('ventosa');
  });

  test('IND18 curso do Liposhape: 1 título de bloco, 6 itens, sem "Módulos"', async ({ page }) => {
    const c = page.locator('#curso-liposhape');
    await expect(c.locator('h4')).toHaveCount(1);
    await expect(c.locator('li')).toHaveCount(6);
    expect(await c.evaluate((e) => e.textContent)).not.toContain('Módulos');
    await expect(c.locator('li').first()).toHaveText('Liposhape/deslizamento com ventosa');
  });

  test('IND19 o WhatsApp do segundo curso leva a mensagem do JSON', async ({ page }) => {
    const href = await page.locator('.curso').nth(1).locator('a[href*="wa.me"]').first().getAttribute('href');
    expect(decodeURIComponent(href).endsWith(CURSOS[1].mensagem_whatsapp)).toBe(true);
  });

  test('IND20 desktop: curso do Liposhape aberto tem 1 coluna e o do Método tem 2', async ({ page }, ti) => {
    test.skip(isMobile(ti), 'só desktop');
    const colunas = (id) => page.locator('#' + id).evaluate((e) => getComputedStyle(e).gridTemplateColumns.trim().split(/\s+/).length);
    for (const [id, esperado] of [['curso-liposhape', 1], ['curso-metodo', 2]]) {
      const btn = page.locator(`button[onclick*="${id}"]`);
      await btn.scrollIntoViewIfNeeded(); await btn.click();
      await expect(page.locator('#' + id)).toBeVisible();
      expect(await colunas(id), id).toBe(esperado);
    }
  });
});

// ===========================================================================
// Depoimentos
// ===========================================================================
test.describe('Depoimentos novos', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/index.html'); });

  test('IND21 há 6 depoimentos; o 5º é o da calça e o 6º o da "luz"', async ({ page }) => {
    const filhos = page.locator('#depoimentos-grid > *');
    await expect(filhos).toHaveCount(DEPS.length);
    expect(DEPS.length).toBe(6);
    await expect(filhos.nth(4)).toContainText('Desde 2019');
    await expect(filhos.nth(5)).toContainText('Você é luz');
  });

  test('IND22 o 6º depoimento não tem serviço (sem span); os outros 5 têm', async ({ page }) => {
    const autores = page.locator('#depoimentos-grid .dep-autor');
    await expect(autores).toHaveCount(6);
    for (let i = 0; i < 5; i++) await expect(autores.nth(i).locator('span')).toHaveCount(1);
    await expect(autores.nth(5).locator('span')).toHaveCount(0);
    await expect(autores.nth(5)).toContainText('Cliente do studio');
  });
});

// ===========================================================================
// Sitemap
// ===========================================================================
test.describe('Sitemap com a seção nova', () => {
  test('IND23 /sitemap.xml lista as 3 fotos e os 2 pôsteres da seção', async ({ request }) => {
    const r = await request.get('/sitemap.xml'); expect(r.status()).toBe(200);
    const t = await r.text();
    const locs = t.match(/<image:loc>[^<]*<\/image:loc>/g) || [];
    for (const fim of ['assets/results/individualizado-1.webp', 'assets/results/individualizado-2.webp', 'assets/results/individualizado-3.webp', 'assets/posteres/individualizado-liposhape.webp', 'assets/posteres/individualizado-corrente.webp']) {
      expect(locs.some((l) => l.endsWith(fim + '</image:loc>')), fim).toBe(true);
    }
  });
});
