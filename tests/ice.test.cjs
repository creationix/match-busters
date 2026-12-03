const assert = require('node:assert/strict');
const { test } = require('node:test');

test('frost growth counts quiet moves, resets on damage, and preserves thawed cells, power-ups, and connectivity', async () => {
  const { createIcePlan, createFrostGrowth, advanceFrost } = await import('../ice.js');
  const { ice } = createIcePlan(8, 8, { tiles: 12, thick: 1 }), grid = ice.map((row, r) => row.map((_, c) => ({ r, c, sp: null })));
  assert.equal(createFrostGrowth(ice), null);
  const state = createFrostGrowth(ice, { after: 3, limit: 4 });
  assert.equal(advanceFrost(ice, grid, state, false), null); assert.equal(state.quiet, 1);
  assert.equal(advanceFrost(ice, grid, state, true), null); assert.equal(state.quiet, 0);
  // This formerly frozen cell can never refreeze, even beside a remaining island.
  const old = ice.flat().findIndex(Boolean), r = old / 8 | 0, c = old % 8;
  ice[r][c] = 0;
  grid[r - 1][c].sp = 'bomb';
  let grown = 0;
  for (let turn = 0; turn < 30; turn++) {
    const before = ice.map(row => row.slice()), cell = advanceFrost(ice, grid, state, false, () => 0);
    if (cell) {
      grown++; assert.equal(ice[cell.r][cell.c], 1);
      assert.ok(before[cell.r - 1][cell.c] || before[cell.r + 1][cell.c] || before[cell.r][cell.c - 1] || before[cell.r][cell.c + 1]);
      assert.equal(grid[cell.r][cell.c].sp, null);
    }
  }
  assert.equal(grown, 4); assert.equal(state.remaining, 0);
  assert.equal(ice[r][c], 0); assert.equal(ice[r - 1][c], 0);
  assert.ok(ice[0].every(n => !n) && ice[7].every(n => !n));
  // Only eligible candidate is a doorway: freezing it would trap the center.
  const tight = Array.from({ length: 5 }, () => Array(5).fill(0));
  tight[2][1] = tight[2][3] = tight[3][2] = 1;
  const pieces = tight.map(row => row.map(() => ({ sp: 'line' }))); pieces[1][2].sp = null;
  const blocked = createFrostGrowth(tight, { after: 1, limit: 1 });
  assert.equal(advanceFrost(tight, pieces, blocked, false), null);
  assert.equal(tight[1][2], 0); assert.equal(blocked.remaining, 1);
  for (const row of tight) row.fill(0);
  assert.equal(advanceFrost(tight, pieces, blocked, false), null);
});
