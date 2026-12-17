#!/usr/bin/env node
'use strict';

// Deterministic capture for a page with window.presentation.{duration,pause,seek}.
const fs = require('node:fs/promises');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

function options(argv) {
  const out = {};
  const allowed = new Set(['input', 'times', 'out', 'viewport', 'playwright', 'selector', 'channel']);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--help') return {help: true};
    const key = argv[i].replace(/^--/, '');
    if (!argv[i].startsWith('--') || !allowed.has(key) || !argv[i + 1] || argv[i + 1].startsWith('--')) {
      throw new Error(`Invalid option: ${argv[i]}`);
    }
    out[key] = argv[++i];
  }
  for (const key of ['input', 'times', 'out']) if (!out[key]) throw new Error(`Missing --${key}`);
  const parts = out.times.split(',');
  out.times = parts.map(Number);
  if (parts.some(v => !v.trim()) || out.times.some(v => !Number.isFinite(v) || v < 0)) {
    throw new Error('--times requires comma-separated nonnegative seconds');
  }
  const match = /^(\d+)x(\d+)$/.exec(out.viewport || '1280x800');
  if (!match || +match[1] < 1 || +match[2] < 1) throw new Error('--viewport requires WIDTHxHEIGHT');
  out.viewport = {width: +match[1], height: +match[2]};
  out.selector = out.selector || '[data-presentation-stage]';
  return out;
}

async function main() {
  const opt = options(process.argv.slice(2));
  if (opt.help) {
    console.log('node capture-frames.cjs --input <file-or-url> --times 0,2,4 --out <dir> [--viewport 1280x800] [--selector page] [--playwright <package-dir>] [--channel chrome]');
    return;
  }
  let playwright;
  try { playwright = require(opt.playwright ? path.resolve(opt.playwright) : 'playwright'); }
  catch { throw new Error('Playwright not found. Supply --playwright with an installed package directory.'); }
  const url = /^(https?:|file:)/i.test(opt.input) ? opt.input : pathToFileURL(path.resolve(opt.input)).href;
  const destination = path.resolve(opt.out);
  await fs.mkdir(destination, {recursive: true});
  let browser;
  const report = {url, viewport: opt.viewport, selector: opt.selector, captures: [], pageErrors: [], requestFailures: []};
  let failure;
  try {
    browser = await playwright.chromium.launch({headless: true, ...(opt.channel ? {channel: opt.channel} : {})});
    const page = await browser.newPage({viewport: opt.viewport, deviceScaleFactor: 1});
    page.on('pageerror', error => report.pageErrors.push(error.message));
    page.on('requestfailed', req => report.requestFailures.push({url: req.url(), error: req.failure()?.errorText}));
    page.on('response', response => {
      if (response.status() >= 400) report.requestFailures.push({url: response.url(), status: response.status()});
    });
    await page.goto(url, {waitUntil: 'load', timeout: 30000});
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => img.decode().catch(() => {})));
    });
    await page.waitForFunction(() => window.presentation && typeof window.presentation.seek === 'function' && typeof window.presentation.pause === 'function', null, {timeout: 10000});
    report.duration = await page.evaluate(async () => {
      await window.presentation.pause();
      return window.presentation.duration;
    });
    if (!Number.isFinite(report.duration) || report.duration <= 0) throw new Error('presentation.duration must be positive seconds');
    if (opt.times.some(t => t > report.duration)) throw new Error(`Capture time exceeds duration ${report.duration}s`);
    report.layout = await page.evaluate(() => ({width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth}));
    for (let i = 0; i < opt.times.length; i++) {
      const seconds = opt.times[i];
      await page.evaluate(async t => {
        await window.presentation.seek(t);
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }, seconds);
      const file = `${String(i).padStart(3, '0')}-${seconds.toFixed(3)}s.png`;
      const target = opt.selector === 'page' ? page : page.locator(opt.selector);
      if (opt.selector !== 'page' && await target.count() !== 1) throw new Error(`Selector must match exactly one stage: ${opt.selector}`);
      await target.screenshot({path: path.join(destination, file), ...(opt.selector === 'page' ? {fullPage: true} : {})});
      report.captures.push({seconds, file});
    }
    if (report.pageErrors.length || report.requestFailures.length) throw new Error('Page or resource errors detected; inspect capture-report.json');
  } catch (error) {
    failure = error;
    report.error = error.message;
  } finally {
    if (browser) await browser.close();
    await fs.writeFile(path.join(destination, 'capture-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  }
  if (failure) throw failure;
  console.log(`Captured ${report.captures.length} frames in ${destination}`);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
