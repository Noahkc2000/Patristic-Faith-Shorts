// Tiny launcher: starts the real BlenderMCP server ("uvx mcp-for-blender") and passes the MCP conversation
// (stdin/stdout) straight through. Uses Claude's built-in Node.js, so nothing extra has to be installed.
// v1.0.1: resolves uv's WinGet shortcut to the real uvx.exe and writes a log so failures can be diagnosed:
//   %USERPROFILE%\OneDrive\Documents\Desktop\ApostolicFaith3D\setup\mcp_debug\launcher.log  (falls back to %TEMP%)
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const home = process.env.USERPROFILE || process.env.HOME || os.homedir();
const local = process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
const logDirs = [path.join(home, 'OneDrive', 'Documents', 'Desktop', 'ApostolicFaith3D', 'setup', 'mcp_debug'), os.tmpdir()];
let logFile = null;
for (const d of logDirs) { try { fs.mkdirSync(d, { recursive: true }); logFile = path.join(d, 'launcher.log'); fs.appendFileSync(logFile, ''); break; } catch {} }
const log = (msg) => { try { if (logFile) fs.appendFileSync(logFile, `[${new Date().toISOString()}] ${msg}\n`); } catch {} };

// stdout belongs to the MCP protocol: never print anything there
const found = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };
const real = (p) => { try { return fs.realpathSync(p); } catch { return p; } };
const candidates = [
  process.env.UVX_PATH,
  path.join(home, '.local', 'bin', 'uvx.exe'),
  path.join(local, 'Microsoft', 'WinGet', 'Links', 'uvx.exe'),
  '/opt/homebrew/bin/uvx', '/usr/local/bin/uvx', path.join(home, '.local', 'bin', 'uvx'),
].filter(Boolean);
// also look inside WinGet's package folder for the real exe (the Links entry is only a shortcut)
try {
  const pk = path.join(local, 'Microsoft', 'WinGet', 'Packages');
  for (const d of fs.readdirSync(pk)) if (d.toLowerCase().startsWith('astral-sh.uv')) candidates.push(path.join(pk, d, 'uvx.exe'));
} catch {}
let uvx = candidates.find(found);
uvx = uvx ? real(uvx) : 'uvx';
log(`start: node ${process.version}, uvx=${uvx}, cwd=${process.cwd()}`);
log(`candidates: ${candidates.map(c => `${c}${found(c) ? ' [ok]' : ''}`).join(' | ')}`);

// v1.0.2: RELAY stdin/stdout through pipes. Handing our stdin straight to the child ('inherit') does not survive inside
// the Microsoft Store Claude app: the server saw end-of-input at once and shut down cleanly ("Connection closed").
const child = spawn(uvx, ['mcp-for-blender'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, env: process.env });
process.stdin.pipe(child.stdin);
child.stdout.pipe(process.stdout);
process.stdin.on('end', () => { log('client closed stdin'); try { child.stdin.end(); } catch {} });
child.stdin.on('error', (e) => log(`child stdin error: ${e.message}`));
process.stdout.on('error', (e) => log(`stdout error: ${e.message}`));
child.stderr.on('data', (b) => { const s = b.toString(); log(`server stderr: ${s.trimEnd()}`); try { process.stderr.write(s); } catch {} });
child.on('error', (err) => { log(`spawn error: ${err.message}`); process.exit(1); });
child.on('exit', (code, sig) => { log(`server exited: code=${code} signal=${sig}`); process.exit(code === null ? 0 : code); });
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => child.kill(s));
