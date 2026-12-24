import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const distDir = path.resolve('dist');
const astroDir = path.join(distDir, '_astro');

const requiredFiles = ['index.html', '404.html', 'CNAME', 'resume/wongcoderResume.pdf'];
for (const rel of requiredFiles) {
  const full = path.join(distDir, rel);
  assert.ok(fs.existsSync(full), `Missing build artifact: dist/${rel}`);
  assert.ok(fs.statSync(full).size > 0, `Empty build artifact: dist/${rel}`);
}

const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const notFoundHtml = fs.readFileSync(path.join(distDir, '404.html'), 'utf8');

// Check every referenced /_astro/* file exists and no orphaned files exist.
const referenced = new Set();
for (const html of [indexHtml, notFoundHtml]) {
  for (const match of html.matchAll(/\/_astro\/[A-Za-z0-9._-]+/g)) {
    referenced.add(path.basename(match[0]));
  }
}
const onDisk = new Set(fs.readdirSync(astroDir));
const missing = [...referenced].filter((f) => !onDisk.has(f)).sort();
const orphaned = [...onDisk].filter((f) => !referenced.has(f)).sort();
assert.deepEqual(missing, [], `Missing referenced _astro assets: ${missing.join(', ')}`);
assert.deepEqual(orphaned, [], `Orphaned _astro assets: ${orphaned.join(', ')}`);

// Syntax-check generated client JS bundles.
for (const file of [...onDisk].filter((f) => f.endsWith('.js'))) {
  const full = path.join(astroDir, file);
  const res = spawnSync(process.execPath, ['--check', full], { encoding: 'utf8' });
  assert.equal(res.status, 0, `JS syntax error in ${file}: ${res.stderr}`);
}

// Content & regression assertions.
const expectedInIndex = [
  'Matthew Wong',
  'Independent Builds',
  'Production Impact',
  'Beyond Code',
  'id="hero-parallax-img"',
  'id="pb-court-svg"',
  'id="hero-lang-toggle"',
  'id="resume-dossier"',
  'id="scroll-progress"',
  'id="hero-s2000-tpl"',
  'id="pb-shot-tpl"',
  'beyond-tpl',
  'rel="icon"',
  '<noscript>',
];
for (const snippet of expectedInIndex) {
  assert.ok(indexHtml.includes(snippet), `index.html missing expected marker: ${snippet}`);
}
assert.ok(!/linkedin/i.test(indexHtml), 'index.html should not contain LinkedIn references');
assert.ok(!/linkedin/i.test(notFoundHtml), '404.html should not contain LinkedIn references');
assert.ok(notFoundHtml.includes('Page not found'), '404.html missing "Page not found" heading');
assert.ok(notFoundHtml.includes('Back to Home'), '404.html missing "Back to Home" link');

// Serve dist/ locally and smoke-test HTTP responses.
const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.webp', 'image/webp'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.pdf', 'application/pdf'],
]);

const server = http.createServer((req, res) => {
  const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
  const resolved = path.resolve(distDir, rel);
  if (!resolved.startsWith(distDir + path.sep) || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }
  const ext = path.extname(resolved);
  res.writeHead(200, { 'Content-Type': contentTypes.get(ext) || 'application/octet-stream' });
  fs.createReadStream(resolved).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

try {
  const pathsToCheck = [
    '/',
    '/404.html',
    '/CNAME',
    '/resume/wongcoderResume.pdf',
    ...[...referenced].sort().map((f) => `/_astro/${f}`),
  ];
  for (const urlPath of pathsToCheck) {
    const resp = await fetch(`${baseUrl}${urlPath}`);
    assert.equal(resp.status, 200, `Expected HTTP 200 for ${urlPath}, got ${resp.status}`);
    const body = Buffer.from(await resp.arrayBuffer());
    assert.ok(body.length > 0, `Empty HTTP body for ${urlPath}`);
    if (urlPath === '/resume/wongcoderResume.pdf') {
      assert.equal(body.subarray(0, 5).toString('utf8'), '%PDF-', 'Resume PDF header is invalid');
    }
    if (urlPath === '/CNAME') {
      assert.equal(body.toString('utf8').trim(), 'thewongcode.net', 'Unexpected CNAME content');
    }
  }
  console.log(`Smoke test passed: ${pathsToCheck.length} endpoints verified, ${referenced.size} _astro assets valid.`);
} finally {
  server.close();
}
