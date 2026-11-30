import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { CacheService } from '../src/cache/cache.service';

describe('CacheService', () => {
  it('stores and retrieves values and tracks hits/misses', async () => {
    const cache = new CacheService();

    assert.equal(await cache.get('missing'), null);
    await cache.set('tasks:project:1', [{ id: 't1' }], 30);

    const hit = await cache.get<any[]>('tasks:project:1');
    assert.deepEqual(hit, [{ id: 't1' }]);

    const stats = cache.getStats();
    assert.equal(stats.hits, 1);
    assert.equal(stats.misses, 1);
    assert.equal(stats.hitRate, 50);
  });

  it('invalidates keys matching prefix', async () => {
    const cache = new CacheService();
    await cache.set('tasks:project:abc:ALL', [1], 30);
    await cache.set('tasks:project:abc:HIGH', [2], 30);
    await cache.set('tasks:project:xyz:ALL', [3], 30);

    const removed = await cache.invalidateByPrefix('tasks:project:abc');
    assert.equal(removed, 2);
    assert.equal(await cache.get('tasks:project:abc:ALL'), null);
    assert.deepEqual(await cache.get('tasks:project:xyz:ALL'), [3]);
  });
});
