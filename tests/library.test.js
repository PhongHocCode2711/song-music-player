import test from 'node:test';
import assert from 'node:assert/strict';
import { clock, extendQueue, originals, searchTracks, sequence, nextId } from '../library.js';

test('search folds Vietnamese diacritics and can narrow favorites by genre', () => {
  const saved = new Set(['coast', 'moon']);
  assert.equal(searchTracks(originals, 'all', 'dia than', saved)[0].id, 'vinyl');
  assert.deepEqual(searchTracks(originals, 'favorites', 'AMBIENT', saved).map(t => t.id), ['moon']);
  assert.deepEqual(searchTracks(originals, 'local', '', saved), []);
});

test('time formatting handles minute boundaries and unknown duration', () => {
  assert.equal(clock(59.75), '1:00');
  assert.equal(clock(655), '10:55');
  assert.equal(clock(Infinity), '–:––');
});

test('shuffle keeps the current track, plays each once and leaves input untouched', () => {
  const list = ['a', 'b', 'c', 'd'];
  const order = sequence(list, 'c', true, () => 0.25);
  assert.equal(order[0], 'c');
  assert.deepEqual([...order].sort(), list);
  assert.deepEqual(list, ['a', 'b', 'c', 'd']);
  assert.equal(nextId(order, order[2], -1, 'off'), order[1]);
});

test('only automatic transitions obey repeat one and stop at end', () => {
  const ids = ['a', 'b'];
  assert.equal(nextId(ids, 'b', 1, 'off', true), null);
  assert.equal(nextId(ids, 'b', 1, 'all', true), 'a');
  assert.equal(nextId(ids, 'b', 1, 'one', true), 'b');
  assert.equal(nextId(ids, 'b', 1, 'one'), 'a');
  assert.equal(nextId(ids, 'a', -1, 'off'), 'b');
});

test('empty and single track queues are well defined', () => {
  assert.equal(nextId([], 'a', 1, 'all'), null);
  assert.equal(nextId(['a'], 'a', 1, 'off', true), null);
  assert.equal(nextId(['a'], 'a', 1, 'all', true), 'a');
});

test('restored tracks participate in previous, next and automatic playback', () => {
  const ids = originals.map(track => track.id);
  const { queue } = extendQueue(ids, ids, ['local-song'], true);
  assert.equal(nextId(queue, ids[0], -1, 'off'), 'local-song');
  assert.equal(nextId(queue, ids.at(-1), 1, 'off', true), 'local-song');
  assert.equal(nextId(queue, 'local-song', 1, 'all', true), ids[0]);
});

test('imports preserve shuffled history and stay out of filtered snapshots', () => {
  const playlist = ['a', 'b', 'c'];
  const queue = ['b', 'c', 'a'];
  const full = extendQueue(playlist, queue, ['a', 'd', 'd'], true);
  assert.deepEqual(full.queue, ['b', 'c', 'a', 'd']);
  assert.deepEqual(full.playlist, ['a', 'b', 'c', 'd']);
  const filtered = extendQueue(playlist, queue, ['d'], false);
  assert.deepEqual(filtered.queue, ['b', 'c', 'a']);
  assert.deepEqual(filtered.playlist, ['a', 'b', 'c']);
});
