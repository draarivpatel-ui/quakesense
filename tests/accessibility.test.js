import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('the title keeps the header to itself and the problem statement opens the workbench', () => {
  const header = html.match(/<header class="app-head">([\s\S]*?)<\/header>/)?.[1] ?? '';
  assert.match(header, /<h1>QuakeSense<\/h1>/);
  assert.doesNotMatch(header, /<h2\b/, 'no second heading inside the header');
  const hook = html.indexOf('<section class="hook"');
  assert.ok(hook > html.indexOf('</header>'), 'the problem statement follows the header');
  assert.ok(hook < html.indexOf('id="presets"'), 'the problem statement precedes the scenario row');
  assert.match(html, /<h2 class="hook-title" id="hook-title">Why does a warning reach one town seconds before the shaking and miss the next\?<\/h2>/);
  assert.match(css, /\.app-head h1 \{ margin-right: auto; \}/);
});

test('scenario and map mode buttons use high contrast control borders', () => {
  assert.match(css, /--control-line: #657260;/);
  assert.match(css, /\.mode-btn \{[^}]*border: 1px solid var\(--control-line\)/);
  assert.match(css, /\.preset-btn \{[^}]*border: 1\.5px solid var\(--control-line\)/);
});

test('mobile interactive controls reserve a 44px touch height', () => {
  const start = css.indexOf('@media (max-width: 720px)');
  assert.notEqual(start, -1);
  const mobile = css.slice(start, css.indexOf('@media (max-width: 430px)'));
  assert.match(mobile, /\.btn, \.mode-btn \{ min-height: 44px; \}/);
  assert.match(mobile, /input\[type="number"\], select \{ min-height: 44px; \}/);
  assert.match(mobile, /input\[type="range"\] \{ min-height: 44px; \}/);
  assert.match(mobile, /\.check \{ min-height: 44px; \}/);
});
