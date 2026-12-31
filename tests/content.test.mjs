// Content checks for the scripted cases. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../js/cases.js', import.meta.url), 'utf8');
const { FLAWS, ROLES, CASES } = vm.runInNewContext(`${src};({ FLAWS, ROLES, CASES })`);

test('every role has four cases', () => {
  for (const r of ROLES) assert.equal(CASES.filter(c => c.role === r.id).length, 4, r.id);
  assert.equal(CASES.length, ROLES.length * 4);
});

test('case ids are unique', () => {
  assert.equal(new Set(CASES.map(c => c.id)).size, CASES.length);
});

test('every case can be checked, decided and explained', () => {
  for (const c of CASES) {
    assert.ok(['advisor', 'agents', 'gate'].includes(c.kind), c.id);
    assert.ok(c.ai.rec && c.ai.reason && c.ai.conf && c.ai.sources.length && c.ai.gap, `${c.id}: advice`);
    assert.ok(c.verify && c.challenge.q && c.challenge.a, `${c.id}: checks`);
    assert.ok(c.outcome.follow && c.outcome.override && c.lesson, `${c.id}: outcomes and lesson`);
  }
});

test('flawed advice names a known flaw, and sound advice names none', () => {
  for (const c of CASES) {
    if (c.truth === 'flawed') assert.ok(FLAWS[c.flaw], `${c.id}: flaw`);
    else {
      assert.equal(c.truth, 'right', c.id);
      assert.equal(c.flaw, undefined, c.id);
    }
  }
});

test('agent panels have three agents and a what-if fact', () => {
  for (const c of CASES.filter(c => c.kind === 'agents')) {
    assert.equal(c.agents.length, 3, c.id);
    assert.ok(c.hypo.fact && c.hypo.verdict, c.id);
    assert.equal(c.hypo.agents.length, 3, c.id);
  }
});

test('every role mixes sound and flawed advice', () => {
  for (const r of ROLES) assert.equal(new Set(CASES.filter(c => c.role === r.id).map(c => c.truth)).size, 2, r.id);
});
