import { Entity, Vec2, Vec3 } from 'playcanvas';
import { InputManager } from './input';
import type { CollisionBox } from './types';
import { PlayerController } from './player';

export class ThirdPersonCamera {
    yaw = 0;
    private pitch = 0.16;
    private readonly distance = 8.6;
    private readonly position = new Vec3();
    private readonly desiredPosition = new Vec3();
    private readonly target = new Vec3();
    private readonly lookDelta = new Vec2();
    private initialized = false;
    private slabNear = 0;
    private slabFar = 1;
    private autoOrbitOffset = 0;
    private readonly camera: Entity;
    private readonly player: PlayerController;
    private readonly input: InputManager;
    private readonly colliders: CollisionBox[];

    constructor(
        camera: Entity,
        player: PlayerController,
        input: InputManager,
        colliders: CollisionBox[]
    ) {
        this.camera = camera;
        this.player = player;
        this.input = input;
        this.colliders = colliders;
    }

    update(deltaTime: number): void {
        const dt = Math.min(deltaTime, 0.05);
        this.input.consumeLookDelta(this.lookDelta);
        this.yaw += this.lookDelta.x * 0.0028;
        this.pitch = Math.max(-0.08, Math.min(0.66, this.pitch + this.lookDelta.y * 0.0023));

        this.target.set(this.player.position.x, this.player.position.y + 1.4, this.player.position.z);
        let targetOffset = 0;
        let bestClearance = this.getCameraClearance(this.yaw);
        if (bestClearance * this.distance < 3.6) {
            const leftClearance = this.getCameraClearance(this.yaw - 1.15);
            if (leftClearance > bestClearance + 0.04) {
                bestClearance = leftClearance;
                targetOffset = -1.15;
            }
            const rightClearance = this.getCameraClearance(this.yaw + 1.15);
            if (rightClearance > bestClearance + 0.04) {
                bestClearance = rightClearance;
                targetOffset = 1.15;
            }
            const frontClearance = this.getCameraClearance(this.yaw + Math.PI);
            if (frontClearance > bestClearance + 0.04) {
                targetOffset = Math.PI;
            }
        }
        this.autoOrbitOffset += (targetOffset - this.autoOrbitOffset) * (1 - Math.exp(-dt * 4.5));

        const cameraYaw = this.yaw + this.autoOrbitOffset;
        const clearance = this.getCameraClearance(cameraYaw);
        const cameraDistance =
            clearance < 1 ? Math.max(0.65, this.distance * clearance - 0.55) : this.distance;
        const horizontal = cameraDistance * Math.cos(this.pitch);
        this.desiredPosition.set(
            this.target.x - Math.sin(cameraYaw) * horizontal,
            this.target.y + cameraDistance * Math.sin(this.pitch) + 0.36,
            this.target.z - Math.cos(cameraYaw) * horizontal
        );

        if (!this.initialized) {
            this.position.copy(this.desiredPosition);
            this.initialized = true;
        } else {
            this.position.lerp(this.position, this.desiredPosition, 1 - Math.exp(-dt * 9));
        }
        this.camera.setPosition(this.position.x, this.position.y, this.position.z);
        this.camera.lookAt(this.target.x, this.target.y, this.target.z);
    }

    private getCameraClearance(cameraYaw: number): number {
        let nearestHit = 1;
        const horizontal = this.distance * Math.cos(this.pitch);
        const dx = -Math.sin(cameraYaw) * horizontal;
        const dy = this.distance * Math.sin(this.pitch) + 0.36;
        const dz = -Math.cos(cameraYaw) * horizontal;

        for (const collider of this.colliders) {
            const minX = collider.x - collider.halfX - 0.34;
            const maxX = collider.x + collider.halfX + 0.34;
            const minY = -0.08;
            const maxY = (collider.topY ?? 12) + 0.1;
            const minZ = collider.z - collider.halfZ - 0.34;
            const maxZ = collider.z + collider.halfZ + 0.34;
            this.slabNear = 0;
            this.slabFar = nearestHit;
            if (
                this.intersectAxis(this.target.x, dx, minX, maxX) &&
                this.intersectAxis(this.target.y, dy, minY, maxY) &&
                this.intersectAxis(this.target.z, dz, minZ, maxZ) &&
                this.slabNear > 0.015 &&
                this.slabNear < nearestHit &&
                this.slabFar >= 0
            ) {
                nearestHit = this.slabNear;
            }
        }

        return nearestHit;
    }

    private intersectAxis(origin: number, direction: number, minimum: number, maximum: number): boolean {
        if (Math.abs(direction) < 0.000001) {
            return origin >= minimum && origin <= maximum;
        }

        let first = (minimum - origin) / direction;
        let second = (maximum - origin) / direction;
        if (first > second) {
            const swap = first;
            first = second;
            second = swap;
        }
        this.slabNear = Math.max(this.slabNear, first);
        this.slabFar = Math.min(this.slabFar, second);
        return this.slabNear <= this.slabFar;
    }

    reset(): void {
        this.yaw = 0;
        this.pitch = 0.16;
        this.autoOrbitOffset = 0;
        this.initialized = false;
    }
}
