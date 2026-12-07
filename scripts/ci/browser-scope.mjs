import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const SHA = /^[a-f0-9]{40}$/;
const SOUTH_PAINT = /^src\/render\/south\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.ts$/;
const WEST_CREATURE = /^src\/render\/creatures\/west\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.ts$/;
const DOC = /^(?:README\.md|docs\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.md)$/;

export function classifyBrowserScope(paths) {
  if (paths.length === 0 || paths.length > 100 || paths.some(path => /[\r\n]/.test(path))) return 'full';
  if (paths.every(path => DOC.test(path))) return 'docs';
  if (paths.every(path => SOUTH_PAINT.test(path))) return 'south-render';
  if (paths.every(path => WEST_CREATURE.test(path))) return 'west-render';
  return 'full';
}

export function browserScope(event, base, head) {
  if (event !== 'pull_request' || !SHA.test(base ?? '') || !SHA.test(head ?? '')) return 'full';
  try {
    const output = execFileSync('git', ['diff', '--no-renames', '--name-only', '-z', `${base}...${head}`, '--'],
      { encoding: 'utf8' });
    if (!output.endsWith('\0')) return 'full';
    return classifyBrowserScope(output.slice(0, -1).split('\0'));
  } catch {
    return 'full';
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(browserScope(process.env.GITHUB_EVENT_NAME, process.env.CI_BASE_SHA, process.env.CI_HEAD_SHA));
}
