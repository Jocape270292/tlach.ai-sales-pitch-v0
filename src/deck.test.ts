import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

interface Scene {
  slide: number;
  body: string;
  notes: string;
  steps: number;
}

const DECK_PATH = path.resolve(
  process.cwd(),
  'public/assets/aistudio/tlach-demo-inmobiliarias-adelanto__2__e3f6d959.html',
);

function loadDeck(): { html: string; scenes: Scene[] } {
  const html = fs.readFileSync(DECK_PATH, 'utf8');
  const lines = html.split('\n');
  const match = lines[30]?.match(/^const scenes=(\[.*\]);/);
  assert.ok(match, 'Expected const scenes=[...]; on line 31');
  const scenes = JSON.parse(match[1]) as Scene[];
  return { html, scenes };
}

test('preserves standalone architecture, Serene Horizon gradient, Jakarta font, and 7 slides', () => {
  const { html, scenes } = loadDeck();
  assert.equal(scenes.length, 7);
  assert.deepEqual(
    scenes.map((s) => s.slide),
    [1, 2, 3, 4, 5, 6, 7],
  );
  assert.match(html, /@font-face\{font-family:Jakarta;src:url\(data:font\/ttf;base64,/);
  assert.match(
    html,
    /<linearGradient id="horizon" gradientUnits="userSpaceOnUse" x1="-23\.58" y1="50\.57" x2="1303\.58" y2="669\.43">/,
  );
  assert.match(html, /viewBox="0 0 1280 720"/);
  assert.match(html, /data:image\/jpeg;base64,/);
  assert.match(html, /id="clip-file"/);
  assert.match(html, /id="load-demo"/);
});

test('preserves WhatsApp demo launch controls on slides 3 and 5', () => {
  const { scenes } = loadDeck();
  assert.match(scenes[2].body, /data-launch-demo="1"/);
  assert.match(scenes[4].body, /data-launch-demo="1"/);
  assert.match(scenes[4].body, /\$20,000/);
  assert.match(scenes[4].body, /\$7,000/);
  assert.match(scenes[4].body, /\$13,000/);
});

test('slide 4 shows 405 timeline, $20,000/$7,000/$13,000 figures, and clarifies not Renta Dividida', () => {
  const { scenes } = loadDeck();
  const s4 = scenes[3];
  assert.match(s4.body, /Firma y entrega/);
  assert.match(s4.body, /\$20,000/);
  assert.match(s4.body, /Primer cobro/);
  assert.match(s4.body, /Historial confirmado/);
  assert.match(s4.body, /Opciones financieras/);
  assert.match(s4.body, /\$7,000/);
  assert.match(s4.body, /\$13,000/);
  assert.match(s4.body, /No es Renta Dividida/);
  assert.match(s4.notes, /Renta Dividida/);
  assert.match(s4.notes, /\$13,000/);
});

test('slide 6 preserves Tu Renta Pro and compares Inquilino, Propietario, and Inmobiliaria', () => {
  const { scenes } = loadDeck();
  const s6 = scenes[5];
  assert.match(s6.body, /Hasta 4 Checks del mismo cierre/);
  assert.match(s6.body, /Tlachito ilimitado/);
  assert.match(s6.body, /Tu Renta base/);
  assert.match(s6.body, /1%/);
  assert.match(s6.body, /INQUILINO/);
  assert.match(s6.body, /Depósito financiado/);
  assert.match(s6.body, /\$6,667/);
  assert.match(s6.body, /Renta Dividida/);
  assert.match(s6.body, /2 × \$10,000/);
  assert.match(s6.body, /PROPIETARIO/);
  assert.match(s6.body, /Anticipo de Rentas/);
  assert.match(s6.body, /\$10,000/);
  assert.match(s6.body, /INMOBILIARIA/);
  assert.match(s6.body, /Adelanto de Comisiones/);
  assert.match(s6.body, /El inquilino no paga esta comisión/);
  assert.match(s6.body, /NOM-151/);
  assert.match(s6.body, /evaluación crediticia/);
});

test('slide 7 preserves Pro prices, 10%/25% incentives, Adelanto distinction, and closing CTA', () => {
  const { scenes } = loadDeck();
  const s7 = scenes[6];
  assert.match(s7.body, /\$4,899/);
  assert.match(s7.body, /\$5,999\.99/);
  assert.match(s7.body, /\$1,499\.99/);
  assert.match(s7.body, /10% de Pro cobrado, sin IVA/);
  assert.match(s7.body, /≈\$422/);
  assert.match(s7.body, /25% de Pro efectivamente cobrado/);
  assert.match(s7.body, /≈\$1,225/);
  assert.match(s7.body, /Adelanto de Comisiones/);
  assert.match(s7.body, /¿Probamos con una renta de tu cartera\?/);
  assert.match(s7.notes, /dos inmobiliarias distintas/);
});

test('index.html and public copy remain synchronized with the edited deck', () => {
  const src = fs.readFileSync(DECK_PATH, 'utf8');
  const pub = fs.readFileSync(
    path.resolve(process.cwd(), 'public/tlach-demo-inmobiliarias-adelanto.html'),
    'utf8',
  );
  const idx = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.equal(src, pub);
  assert.match(idx, /¿Probamos con una renta de tu cartera\?/);
  assert.match(idx, /Del contrato al historial que abre opciones/);
});
