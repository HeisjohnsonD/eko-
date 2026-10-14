import type { CollisionBox } from './types';

export type AxisVector = {
    x: number;
    y: number;
};

export function normalizeAxes(axes: AxisVector): void {
    const length = Math.hypot(axes.x, axes.y);
    if (length > 1) {
        axes.x /= length;
        axes.y /= length;
    }
}

export function circleIntersectsAabb(
    x: number,
    z: number,
    radius: number,
    box: CollisionBox
): boolean {
    const nearestX = Math.max(box.x - box.halfX, Math.min(x, box.x + box.halfX));
    const nearestZ = Math.max(box.z - box.halfZ, Math.min(z, box.z + box.halfZ));
    const dx = x - nearestX;
    const dz = z - nearestZ;
    return dx * dx + dz * dz < radius * radius;
}
