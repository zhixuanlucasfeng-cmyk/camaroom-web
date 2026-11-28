const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const heroScript = () => html.slice(html.indexOf('</video>')).match(/<script>([\s\S]*?)<\/script>/)[1];
function runHeroScript(portrait) {
  const vm = require('node:vm');
  const counts = { loads: 0, plays: 0 };
  const attrs = { 'data-src': 'assets/video/hero-1280.mp4', 'data-src-portrait': 'assets/video/hero-mobile.mp4' };
  const source = {
    getAttribute: name => attrs[name],
    parentNode: { load: () => counts.loads++, play: () => { counts.plays++; return Promise.resolve(); } }
  };
  vm.runInNewContext(heroScript(), {
    document: { querySelector: () => source },
    window: { matchMedia: query => ({ matches: portrait && /aspect-ratio/.test(query) }) },
    navigator: { connection: { effectiveType: '3g', saveData: false } }
  });
  return { src: source.src, ...counts };
}

test('hero video starts on 3G without waiting for page load or idle', () => {
  const run = runHeroScript(false);
  assert.equal(run.src, 'assets/video/hero-1280.mp4');
  assert.equal(run.loads, 1);
  assert.equal(run.plays, 1);
});

test('portrait phones get the centre-cropped 720p footage', () => {
  assert.equal(runHeroScript(true).src, 'assets/video/hero-mobile.mp4');
  for (const file of ['hero-1280.mp4', 'hero-mobile.mp4'])
    assert.equal(fs.existsSync(path.join(root, 'assets', 'video', file)), true, file);
});

function firstViewportMarkup(document) {
  const match = document.match(/<section[^>]*\bid="top"[^>]*>/);
  const start = match ? match.index : -1;
  const end = document.indexOf('</section>', start);
  assert.notEqual(start, -1, 'page must ship a primary first viewport');
  assert.notEqual(end, -1, 'primary first viewport must be complete');
  return document.slice(start, end + 10);
}

test('the old hero video is shipped and enhanced for visitors who allow motion', () => {
  const firstViewport = firstViewportMarkup(html);

  assert.match(firstViewport, /<video[^>]*id="heroVideo"[^>]*autoplay[^>]*muted[^>]*loop[^>]*playsinline/);
  assert.match(firstViewport, /poster="assets\/video\/poster\.jpg"/);
  assert.match(firstViewport, /<source data-src="assets\/video\/hero-1280\.mp4" data-src-portrait="assets\/video\/hero-mobile\.mp4" type="video\/mp4">/);
  assert.match(firstViewport, /source\.parentNode\.load\(\)/);
  assert.equal(fs.existsSync(path.join(root, 'hero-bg.mp4')), true);
  assert.equal(fs.existsSync(path.join(root, 'assets', 'video', 'poster.jpg')), true);
});

test('the hero keeps the video and drops the decorative overlays', () => {
  const firstViewport = firstViewportMarkup(html);

  // 2026-11-28: the video stays (owner request); sky, motes, grid and eyebrow read as template decoration.
  assert.doesNotMatch(firstViewport, /class="hero-sky"|id="heroMotes"|class="hero-grid"|class="eyebrow"/);
  assert.doesNotMatch(firstViewport, /opacity:\s*0\.55/);
  assert.doesNotMatch(html, /background-clip:text/, 'no gradient headline text');
  assert.doesNotMatch(html, /class="sun2"|class="cells"/, 'no CSS sun orb over the About photo');
  assert.match(firstViewport, /class="hero-trust"/);
  assert.doesNotMatch(firstViewport, /id="proofRecord"|data-family=/);
  assert.doesNotMatch(html, /assets\/css\/restar-record\.css/);
});

test('the original product catalogue layout remains wired to live products and cart actions', () => {
  assert.match(html, /<section class="section section--mist" id="products">/);
  assert.match(html, /<div class="filters" id="filters"><\/div>/);
  assert.match(html, /<div class="grid" id="grid"><\/div>/);
  assert.match(html, /class="card-photo"/);
  assert.match(html, /class="btn btn--ghost add-to-cart"/);
  assert.match(html, /window\.Cart\.add\(\{ sku:/);
  assert.match(html, /catalogLoader\.load\(servedCountry,\s*applyCatalog\)/);
  assert.match(html, /id="modal" role="dialog"/);
});

test('the customer assistant keeps composition-safe message sending', () => {
  assert.match(html, /!e\.isComposing/);
});
