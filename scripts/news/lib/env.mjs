// Reads .env.local (and .env) into process.env without printing anything. Existing variables win.
import fs from 'node:fs';
import path from 'node:path';

export function loadEnv(root) {
  for (const name of ['.env.local', '.env']) {
    const file = path.join(root, name);
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (!m || line.trimStart().startsWith('#')) continue;
      const value = m[2].replace(/^(['"])(.*)\1$/, '$2');
      if (value && process.env[m[1]] === undefined) process.env[m[1]] = value;
    }
  }
}
