import assert from 'node:assert/strict';
import { test } from 'node:test';
import { circleIntersectsAabb, normalizeAxes } from '../src/game/physics.ts';

test('diagonal movement axes are normalized to walking speed', () => {
    const axes = { x: 1, y: 1 };
    normalizeAxes(axes);

    assert.ok(Math.abs(Math.hypot(axes.x, axes.y) - 1) < 1e-9);
    assert.ok(Math.abs(axes.x - Math.SQRT1_2) < 1e-9);
    assert.ok(Math.abs(axes.y - Math.SQRT1_2) < 1e-9);
});

test('single-axis movement keeps its full input strength', () => {
    const axes = { x: 0, y: -1 };
    normalizeAxes(axes);

    assert.deepEqual(axes, { x: 0, y: -1 });
});

test('player radius stops at building faces and corners', () => {
    const building = { x: 0, z: 0, halfX: 1, halfZ: 1 };

    assert.equal(circleIntersectsAabb(1.4, 0, 0.5, building), true);
    assert.equal(circleIntersectsAabb(1.6, 0, 0.5, building), false);
    assert.equal(circleIntersectsAabb(1.35, 1.35, 0.5, building), true);
    assert.equal(circleIntersectsAabb(1.36, 1.36, 0.5, building), false);
});
