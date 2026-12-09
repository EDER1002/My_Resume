import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resume } from '../src/data/resume.js';
import { renderPage } from '../src/content/templates.js';
const page = renderPage(resume, '/My_Resume/');
test('original and new projects retained without duplicate names', () => {
  assert.equal(resume.projects.length, 11);
  assert.equal(new Set(resume.projects.map(p => p.name)).size, 11);
  for (const p of resume.projects) assert.ok(page.body.includes(p.name), p.name);
});
test('local experiments have no invented links or PDF entries', () => {
  const lab = resume.projects.filter(p => p.group === 'lab');
  assert.equal(lab.length, 3);
  for (const p of lab) { assert.equal(p.links.length, 0); assert.equal(p.pdf, false); }
  assert.ok(page.body.includes('No public repository linked'));
});
test('all project assets and public project links are well formed', () => {
  for (const p of resume.projects) {
    assert.ok(existsSync(new URL('../public/' + p.image.src, import.meta.url)), p.image.src);
    for (const l of p.links) assert.equal(new URL(l.url).protocol, 'https:');
  }
  assert.ok(page.body.includes('https://github.com/EDER1002/lot-map-opencode/releases/tag/v0.1.3'));
});
test('static rendering has unique IDs and all resume sections', () => {
  const ids = [...page.body.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ['main','projects','skills','education','projects-featured','projects-lab','projects-more']) assert.ok(ids.includes(id), id);
  assert.ok(page.head.includes('AI Systems &amp; Developer Tools'));
});
test('five prioritized projects for the ATS PDF', () => {
  assert.equal(resume.projects.filter(p => p.pdf !== false).length, 5);
  assert.ok(resume.projects.find(p => p.name === 'Lot Map for OpenCode').short);
});
