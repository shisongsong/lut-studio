import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Find a usable Chromium for the headless scripts.
 *
 * The ms-playwright cache on this machine gets rotated without warning (build
 * 1254 vanished, then 1208 appeared), so a hard-coded path breaks the daily run.
 * Order: explicit env var -> any cached full Chromium (newest build first) ->
 * any cached chrome-headless-shell -> '' (let Playwright resolve, which prints its
 * own "run npx playwright install" hint if nothing is there).
 */
export function resolveChromium(home = process.env.HOME || '') {
  if (process.env.PLAYWRIGHT_CHROMIUM && existsSync(process.env.PLAYWRIGHT_CHROMIUM)) {
    return process.env.PLAYWRIGHT_CHROMIUM;
  }
  const cache = join(home, 'Library', 'Caches', 'ms-playwright');
  if (!existsSync(cache)) return '';
  const builds = readdirSync(cache)
    .filter((name) => /^chromium-\d+$/.test(name) || /^chromium_headless_shell-\d+$/.test(name))
    .sort((a, b) => Number(b.split('-').pop()) - Number(a.split('-').pop()));
  for (const build of builds) {
    const full = join(cache, build, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing');
    if (existsSync(full)) return full;
  }
  for (const build of builds) {
    const shell = join(cache, build, 'chrome-headless-shell-mac-arm64', 'chrome-headless-shell');
    if (existsSync(shell)) return shell;
  }
  return '';
}
