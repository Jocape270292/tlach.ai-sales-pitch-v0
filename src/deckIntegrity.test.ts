import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

interface DeckScene {
  slide: number;
  steps: number;
  notes: string;
  body: string;
}

function loadDeck(path: string): { html: string; scenes: DeckScene[] } {
  const html = fs.readFileSync(path, 'utf8');
  const marker = 'const scenes=';
  const start = html.indexOf(marker);
  assert.ok(start >= 0, `scenes marker missing in ${path}`);
  const end = html.indexOf('];', start);
  assert.ok(end > start, `scenes terminator missing in ${path}`);
  const scenes = JSON.parse(html.slice(start + marker.length, end + 1)) as DeckScene[];
  return { html, scenes };
}

const DECK_PATH = 'public/tlach-demo-inmobiliarias-adelanto.html';

test('source HTML and public copy stay identical and index.html routes to the standalone deck', () => {
  const source = fs.readFileSync(
    'public/assets/aistudio/tlach-demo-inmobiliarias-adelanto__2__e3f6d959.html',
    'utf8'
  );
  const publicCopy = fs.readFileSync(DECK_PATH, 'utf8');
  const entry = fs.readFileSync('index.html', 'utf8');
  assert.equal(source, publicCopy);
  assert.ok(entry.includes('/tlach-demo-inmobiliarias-adelanto.html'));
  assert.ok(entry.length < 4096, 'index.html should stay lightweight for fast Vite startup');
});

test('visual identity, embedded font, horizon gradient, photo, and controls are preserved', () => {
  const { html, scenes } = loadDeck(DECK_PATH);
  assert.equal(scenes.length, 7);
  assert.ok(html.includes('@font-face{font-family:Jakarta;src:url(data:font/ttf;base64,'));
  assert.ok(
    html.includes(
      '<linearGradient id="horizon" gradientUnits="userSpaceOnUse" x1="-23.58" y1="50.57" x2="1303.58" y2="669.43">'
    )
  );
  assert.ok(html.includes('stop-color="#F2E1CF"'));
  assert.ok(html.includes('stop-color="#F5EBE1"'));
  assert.ok(html.includes('stop-color="#E1ECF4"'));
  assert.ok(html.includes('id="load-demo"'));
  assert.ok(html.includes('id="clip-file"'));
  assert.ok(html.includes('id="refs"'));
  assert.ok(scenes[0].body.includes('data:image/'));
  assert.ok(scenes[2].body.includes('data-launch-demo="1"'));
  assert.ok(scenes[4].body.includes('data-launch-demo="1"'));
});

test('slide 4 covers 405 lifecycle, partial $7,000 / $13,000 balance, and Renta Dividida distinction', () => {
  const { scenes } = loadDeck(DECK_PATH);
  const s4 = scenes[3];
  assert.equal(s4.slide, 4);
  assert.ok(s4.body.includes('$20,000'));
  assert.ok(s4.body.includes('$7,000'));
  assert.ok(s4.body.includes('$13,000'));
  assert.ok(s4.body.includes('No es Renta Dividida'));
  assert.ok(s4.body.includes('01 · CONTRATO'));
  assert.ok(s4.body.includes('02 · PRIMER COBRO'));
  assert.ok(s4.body.includes('03 · HISTORIAL'));
  assert.ok(s4.body.includes('04 · OPCIONES FINANCIERAS'));
  assert.ok(s4.notes.includes('NO es Renta Dividida'));
});

test('slide 6 preserves Tu Renta Pro benefits and adds 3-party 405 comparison', () => {
  const { scenes } = loadDeck(DECK_PATH);
  const s6 = scenes[5];
  assert.equal(s6.slide, 6);
  // Pro inclusions
  assert.ok(s6.body.includes('Para cerrar'));
  assert.ok(s6.body.includes('Para administrar'));
  assert.ok(s6.body.includes('Para pedir liquidez'));
  // Tenant
  assert.ok(s6.body.includes('Depósito financiado'));
  assert.ok(s6.body.includes('~$6,667'));
  assert.ok(s6.body.includes('Renta Dividida'));
  assert.ok(s6.body.includes('2 × $10,000'));
  assert.ok(s6.body.includes('no deuda simultánea'));
  // Owner
  assert.ok(s6.body.includes('Anticipo de Rentas'));
  assert.ok(s6.body.includes('$10,000'));
  assert.ok(s6.body.includes('primer cobro verificado'));
  // Agency
  assert.ok(s6.body.includes('Adelanto de Comisiones'));
  assert.ok(s6.body.includes('01 · A LA FIRMA'));
  assert.ok(s6.body.includes('02 · A LA ENTREGA'));
  assert.ok(s6.body.includes('El inquilino no lo paga.'));
  // Disclaimer
  assert.ok(s6.body.includes('antes de comisiones de financiamiento'));
});

test('slide 7 preserves Pro prices/incentives and separates them from Adelanto de Comisiones', () => {
  const { scenes } = loadDeck(DECK_PATH);
  const s7 = scenes[6];
  assert.equal(s7.slide, 7);
  assert.ok(s7.body.includes('$4,899'));
  assert.ok(s7.body.includes('$422'));
  assert.ok(s7.body.includes('10% de Pro cobrado, sin IVA'));
  assert.ok(s7.body.includes('$1,225'));
  assert.ok(s7.body.includes('25% de Pro cobrado, al cierre de la renta referida'));
  assert.ok(s7.body.includes('DISTINTO DE LOS INCENTIVOS DE PRO'));
  assert.ok(s7.body.includes('$10,000'));
  assert.ok(s7.body.includes('Check individual $1,499.99'));
  assert.ok(s7.body.includes('Pro a plazos $5,999.99'));
  assert.ok(s7.body.includes('antes de comisiones de financiamiento'));
  assert.ok(s7.body.includes('El inquilino no lo paga.'));
});

test('generated Colocación and Administración demo videos exist and are wired to slides 3 and 5', () => {
  const { html } = loadDeck(DECK_PATH);
  const colPath = 'public/assets/demos/demo-colocacion.mp4';
  const admPath = 'public/assets/demos/demo-administracion.mp4';
  assert.ok(fs.existsSync(colPath), 'demo-colocacion.mp4 should exist');
  assert.ok(fs.existsSync(admPath), 'demo-administracion.mp4 should exist');
  assert.ok(fs.statSync(colPath).size > 500_000, 'demo-colocacion.mp4 should be non-trivial');
  assert.ok(fs.statSync(admPath).size > 500_000, 'demo-administracion.mp4 should be non-trivial');
  assert.ok(html.includes("3:{src:'/assets/demos/demo-colocacion.mp4',b64Id:'demo-b64-3'"));
  assert.ok(html.includes("5:{src:'/assets/demos/demo-administracion.mp4',b64Id:'demo-b64-5'"));
  for (const id of ['demo-b64-3', 'demo-b64-5']) {
    const tag = `<script type="text/plain" id="${id}">`;
    const s = html.indexOf(tag);
    assert.ok(s >= 0, `${id} payload should be embedded in HTML`);
    const e = html.indexOf('</script>', s + tag.length);
    assert.ok(e > s + tag.length + 1000, `${id} payload should be non-trivial`);
    const head = Buffer.from(html.slice(s + tag.length, s + tag.length + 64), 'base64');
    assert.equal(head.subarray(4, 8).toString('ascii'), 'ftyp', `${id} should start with MP4 ftyp box`);
  }
  // Confirm both MP4s contain an AAC audio track (mp4a box)
  assert.ok(fs.readFileSync(colPath).includes(Buffer.from('mp4a')), 'demo-colocacion.mp4 should contain AAC audio');
  assert.ok(fs.readFileSync(admPath).includes(Buffer.from('mp4a')), 'demo-administracion.mp4 should contain AAC audio');
  assert.ok(html.includes('id="clip-script-toggle"'));
  assert.ok(html.includes('id="clip-script"'));
  assert.ok(html.includes('id="clip-upload"'));
  assert.ok(html.includes('id="clip-file"'));
});

