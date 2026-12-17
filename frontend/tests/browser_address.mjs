import {readFile} from 'node:fs/promises';
import {join} from 'node:path';

// Chromium creates this file before it finishes writing the two lines.
// Windows Edge may also hand off to another process and exit successfully.
export async function readDebuggerAddress(profile, browser) {
  if (browser.exitCode !== null && browser.exitCode !== 0) {
    throw Error('Browser launcher exited with code ' + browser.exitCode);
  }
  let raw;
  try {
    raw = await readFile(join(profile, 'DevToolsActivePort'), 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EBUSY') return;
    throw error;
  }
  const [port, path] = raw.trim().split(/\r?\n/);
  if (/^\d+$/.test(port) && /^\/devtools\/browser\/[\da-f-]{36}$/i.test(path)) {
    return [port, path];
  }
}
