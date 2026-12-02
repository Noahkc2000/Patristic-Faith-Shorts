// Tiny launcher: starts the real BlenderMCP server ("uvx mcp-for-blender") and passes the MCP conversation
// (stdin/stdout) straight through. Uses Claude's built-in Node.js, so nothing extra has to be installed.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const home = process.env.USERPROFILE || process.env.HOME || '';
const local = process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
const candidates = [
  process.env.UVX_PATH,
  path.join(local, 'Microsoft', 'WinGet', 'Links', 'uvx.exe'),
  path.join(home, '.local', 'bin', 'uvx.exe'),
  path.join(home, '.local', 'bin', 'uvx'),
  '/opt/homebrew/bin/uvx',
  '/usr/local/bin/uvx',
].filter(Boolean);
const uvx = candidates.find(p => { try { return fs.statSync(p).isFile(); } catch { return false; } }) || 'uvx';

const child = spawn(uvx, ['mcp-for-blender'], { stdio: 'inherit', windowsHide: true });
child.on('error', err => { console.error(`[mcp-for-blender launcher] could not start ${uvx}: ${err.message}`); process.exit(1); });
child.on('exit', code => process.exit(code === null ? 0 : code));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => child.kill(sig));
