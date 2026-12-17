// Smart delta + parallel FTP uploader for Solar Drift VR (WebLive -> /public_html/solar-drift-vr)
// Compares local SHA-256 hashes against live https://media.allwebgroup.com/solar-drift-vr/,
// uploads only changed/new files via curl.exe (publishing index.html LAST), and verifies live SHA-256 hashes.
const { spawn } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', 'WebLive');
const liveBase = 'https://media.allwebgroup.com/solar-drift-vr/';
const remoteBase = '/public_html/solar-drift-vr';
const forceAll = process.argv.includes('--all');
const allowed = new Set(['.html', '.css', '.js', '.json', '.jpg', '.jpeg', '.png', '.webp', '.svg', '.mp3', '.ogg', '.wav', '.ttf', '.woff', '.woff2', '.glb', '.gltf', '.bin', '.wasm', '.txt', '.md', '.ico', '.map', '.b64']);
const textExt = new Set(['.html', '.css', '.js', '.json', '.txt', '.md', '.svg', '.b64']);

function loadDotEnv(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const raw of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq > 0) out[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
  }
  return out;
}

function walk(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name.startsWith('.') || ent.isSymbolicLink()) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, acc);
    else if (allowed.has(path.extname(ent.name).toLowerCase()) || ent.name.toUpperCase() === 'LICENSE') {
      acc.push({ full, rel: path.relative(root, full).split(path.sep).join('/') });
    }
  }
  return acc;
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function uploadOne({ host, port, user, pass, file }) {
  return new Promise((resolve, reject) => {
    const url = `ftp://${host}:${port}${remoteBase}/${encodeURI(file.rel)}`;
    const args = [
      '--silent', '--show-error', '--fail',
      '--ftp-pasv', '--ftp-create-dirs',
      '--connect-timeout', '20', '--max-time', '180', '--retry', '2',
      '--user', `${user}:${pass}`,
      '-T', file.full,
      url
    ];
    const child = spawn('curl.exe', args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let errText = '';
    child.stderr.on('data', d => { errText += d.toString(); });
    child.on('close', code => {
      if (code === 0) resolve();
      else reject(new Error(`curl(${code}) ${file.rel}: ${errText.trim()}`));
    });
  });
}

(async () => {
  const envCandidates = [
    path.resolve(__dirname, '..', '.env.ftp'),
    path.resolve(__dirname, '..', '..', '..', 'Planets_in_the_Solar_System_V2-main', '.env.ftp'),
  ];
  let cfg = {};
  for (const f of envCandidates) if (fs.existsSync(f)) { cfg = loadDotEnv(f); break; }

  const host = process.env.FTP_HOST || cfg.FTP_HOST || 'allwebgroup.com';
  const port = process.env.FTP_PORT || cfg.FTP_PORT || '21';
  const user = process.env.FTP_USER || cfg.FTP_USER || 'media@allwebgroup.com';
  const pass = process.env.FTP_PASS || cfg.FTP_PASS || '';
  if (!pass) {
    console.error('[deploy] Missing FTP_PASS in .env.ftp or environment.');
    process.exit(2);
  }

  const allFiles = walk(root);
  const changed = [];
  let idx = 0;

  console.log(`[deploy] Checking ${allFiles.length} local files against ${liveBase} ...`);
  async function diffWorker() {
    while (idx < allFiles.length) {
      const f = allFiles[idx++];
      const buf = fs.readFileSync(f.full);
      f.sha = sha256(buf);
      if (forceAll) { changed.push(f); continue; }
      const isTxt = textExt.has(path.extname(f.full).toLowerCase()) || path.basename(f.full).toUpperCase() === 'LICENSE';
      const normSha = isTxt ? sha256(Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'))) : f.sha;
      try {
        const r = await fetch(liveBase + encodeURI(f.rel) + '?chk=' + Date.now(), { signal: AbortSignal.timeout(15000) });
        if (!r.ok) { changed.push(f); continue; }
        const remSha = sha256(Buffer.from(await r.arrayBuffer()));
        if (remSha !== f.sha && remSha !== normSha) changed.push(f);
      } catch {
        changed.push(f);
      }
    }
  }
  await Promise.all(Array.from({ length: 10 }, () => diffWorker()));

  if (changed.length === 0) {
    console.log('[deploy] Live server is already up-to-date (0 changed files).');
    return;
  }

  changed.sort((a, b) => a.rel === 'index.html' ? 1 : b.rel === 'index.html' ? -1 : a.rel.localeCompare(b.rel));
  const indexLast = changed[changed.length - 1]?.rel === 'index.html' ? changed.pop() : null;
  const total = changed.length + (indexLast ? 1 : 0);

  console.log(`[deploy] Uploading ${total} file(s) to ftp://${host}${remoteBase} ...`);
  let uIdx = 0, done = 0, failed = 0;
  const uploaded = [];

  async function uploadWorker() {
    while (uIdx < changed.length) {
      const file = changed[uIdx++];
      try {
        await uploadOne({ host, port, user, pass, file });
        done++; uploaded.push(file);
        console.log(`[deploy] ${done}/${total} uploaded: ${file.rel}`);
      } catch (e) {
        failed++;
        console.error('[deploy] FAILED:', e.message);
      }
    }
  }
  await Promise.all(Array.from({ length: 5 }, () => uploadWorker()));

  if (failed === 0 && indexLast) {
    try {
      await uploadOne({ host, port, user, pass, file: indexLast });
      done++; uploaded.push(indexLast);
      console.log(`[deploy] ${done}/${total} uploaded: ${indexLast.rel}`);
    } catch (e) {
      failed++;
      console.error('[deploy] FAILED:', e.message);
    }
  }

  if (failed > 0) {
    console.error(`[deploy] Aborted verification: ${failed} file(s) failed to upload.`);
    process.exit(1);
  }

  console.log(`[deploy] Verifying SHA-256 hashes over HTTPS (${uploaded.length} files) ...`);
  let vIdx = 0, verified = 0;
  async function verifyWorker() {
    while (vIdx < uploaded.length) {
      const f = uploaded[vIdx++];
      let ok = false;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const r = await fetch(`${liveBase}${encodeURI(f.rel)}?verify=${Date.now()}-${attempt}`, { signal: AbortSignal.timeout(25000) });
          if (r.ok && sha256(Buffer.from(await r.arrayBuffer())) === f.sha) { ok = true; break; }
        } catch {}
        await new Promise(res => setTimeout(res, 1500));
      }
      if (!ok) {
        console.error(`[deploy] HTTPS hash mismatch: ${f.rel}`);
        process.exitCode = 1;
      } else {
        verified++;
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, () => verifyWorker()));
  console.log(`[deploy] COMPLETE: ${verified}/${uploaded.length} files verified live at ${liveBase}`);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
