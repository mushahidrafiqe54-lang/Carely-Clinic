import fs from 'fs';
import path from 'path';

const WATCHED_DIRS = ['src', 'public'];
const WATCHED_FILES = ['index.html', 'package.json'];

function fnv1aUpdate(hash: bigint, str: string): bigint {
  let h = hash;
  for (let i = 0; i < str.length; i++) {
    h ^= BigInt(str.charCodeAt(i));
    h = BigInt.asUintN(64, h * 1099511628211n);
  }
  return h;
}

function walkStats(dirPath: string, rootDir: string, entries: string[]) {
  if (!fs.existsSync(dirPath)) return;
  const items = fs.readdirSync(dirPath, { withFileTypes: true });
  items.sort((a, b) => a.name.localeCompare(b.name));

  for (const item of items) {
    if (
      item.name === 'node_modules' ||
      item.name === '.git' ||
      item.name === 'dist' ||
      item.name === 'dev-dist' ||
      item.name.startsWith('tmp_')
    ) {
      continue;
    }
    const fullPath = path.join(dirPath, item.name);
    if (item.isDirectory()) {
      walkStats(fullPath, rootDir, entries);
    } else if (item.isFile()) {
      try {
        const st = fs.statSync(fullPath);
        const rel = path.relative(rootDir, fullPath).replace(/\\/g, '/');
        entries.push(`${rel}:${Math.round(st.mtimeMs)}:${st.size}`);
      } catch {
        // ignore transient files deleted mid-scan
      }
    }
  }
}

export function computeWorkspaceVersion(rootDir: string): string {
  const entries: string[] = [];

  for (const file of WATCHED_FILES) {
    const full = path.join(rootDir, file);
    if (fs.existsSync(full)) {
      try {
        const st = fs.statSync(full);
        entries.push(`${file}:${Math.round(st.mtimeMs)}:${st.size}`);
      } catch {
        // ignore
      }
    }
  }

  for (const dir of WATCHED_DIRS) {
    walkStats(path.join(rootDir, dir), rootDir, entries);
  }

  let hash = 14695981039346656037n;
  for (const entry of entries) {
    hash = fnv1aUpdate(hash, entry);
    hash = fnv1aUpdate(hash, '|');
  }
  return `v-${hash.toString(36)}`;
}

export function readDistBuildVersion(distDir: string): string {
  const indexPath = path.join(distDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    try {
      const html = fs.readFileSync(indexPath, 'utf8');
      const match = html.match(/<meta\s+name=["']app-version["']\s+content=["']([^"']+)["']/i);
      if (match?.[1]) {
        return match[1];
      }
      const st = fs.statSync(indexPath);
      return `dist-${Math.round(st.mtimeMs)}-${st.size}`;
    } catch {
      // ignore
    }
  }
  return 'dist-unknown';
}
