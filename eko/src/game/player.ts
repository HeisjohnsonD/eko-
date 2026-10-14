import { Entity, Vec2, Vec3 } from 'playcanvas';
import { createCharacter, type CharacterRig } from './character';
import type { CollisionBox, Vec3Tuple } from './types';
import { InputManager } from './input';
import type { Palette } from './primitives';
import { circleIntersectsAabb, normalizeAxes } from './physics';

export class PlayerController {
    readonly position: Vec3;
    private readonly velocity = new Vec3();
    private readonly axes = new Vec2();
    private readonly direction = new Vec3();
    private readonly rig: CharacterRig;
    private yaw = 0;
    private readonly radius = 0.46;
    private readonly start: Vec3Tuple;
    private readonly input: InputManager;
    private readonly colliders: CollisionBox[];

    constructor(
        parent: Entity,
        input: InputManager,
        colliders: CollisionBox[],
        start: Vec3Tuple,
        palette: Palette
    ) {
        this.input = input;
        this.colliders = colliders;
        this.start = [...start];
        this.position = new Vec3(start[0], start[1], start[2]);
        this.rig = createCharacter(parent, palette);
        this.rig.root.setPosition(this.position.x, this.position.y, this.position.z);
    }

    update(deltaTime: number, cameraYaw: number): void {
        const dt = Math.min(deltaTime, 0.05);
        this.input.readMovement(this.axes);
        normalizeAxes(this.axes);
        const inputLength = Math.hypot(this.axes.x, this.axes.y);

        const sinYaw = Math.sin(cameraYaw);
        const cosYaw = Math.cos(cameraYaw);
        this.direction.set(
            sinYaw * this.axes.y + cosYaw * this.axes.x,
            0,
            cosYaw * this.axes.y - sinYaw * this.axes.x
        );
        const moving = inputLength > 0.001;
        const speed = this.input.isSprinting() ? 6.5 : 3.6;
        if (moving) this.direction.normalize().mulScalar(speed);
        else this.direction.set(0, 0, 0);

        const response = 1 - Math.exp(-dt * (moving ? 13 : 15));
        this.velocity.lerp(this.velocity, this.direction, response);

        const nextX = this.position.x + this.velocity.x * dt;
        if (Math.abs(nextX) < 82 && !this.collides(nextX, this.position.z)) {
            this.position.x = nextX;
        } else {
            this.velocity.x = 0;
        }

        const nextZ = this.position.z + this.velocity.z * dt;
        if (Math.abs(nextZ) < 64 && !this.collides(this.position.x, nextZ)) {
            this.position.z = nextZ;
        } else {
            this.velocity.z = 0;
        }

        this.position.y = 0.06;
        this.rig.root.setPosition(this.position.x, this.position.y, this.position.z);

        const horizontalSpeed = Math.hypot(this.velocity.x, this.velocity.z);
        if (horizontalSpeed > 0.09) {
            const targetYaw = (Math.atan2(this.velocity.x, this.velocity.z) * 180) / Math.PI;
            let difference = ((targetYaw - this.yaw + 540) % 360) - 180;
            if (difference < -180) difference += 360;
            this.yaw += difference * (1 - Math.exp(-dt * 12));
            this.rig.root.setEulerAngles(0, this.yaw, 0);
        }

        this.rig.animate(dt, horizontalSpeed);
    }

    private collides(x: number, z: number): boolean {
        for (const collider of this.colliders) {
            if (circleIntersectsAabb(x, z, this.radius, collider)) return true;
        }
        return false;
    }

    reset(): void {
        this.position.set(this.start[0], this.start[1], this.start[2]);
        this.velocity.set(0, 0, 0);
        this.yaw = 0;
        this.rig.root.setPosition(this.position);
        this.rig.root.setEulerAngles(0, 0, 0);
    }
}
