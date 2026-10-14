import { Vec2 } from 'playcanvas';

export class InputManager {
    private readonly keys = new Set<string>();
    private readonly lookDelta = new Vec2();
    private paused = false;
    private dragging = false;
    private readonly onPauseToggle: () => void;
    private readonly canvas: HTMLCanvasElement;

    constructor(canvas: HTMLCanvasElement, onPauseToggle: () => void) {
        this.canvas = canvas;
        this.onPauseToggle = onPauseToggle;
        window.addEventListener('keydown', this.handleKeyDown);
        window.addEventListener('keyup', this.handleKeyUp);
        window.addEventListener('blur', this.clear);
        document.addEventListener('visibilitychange', this.handleVisibilityChange);
        document.addEventListener('pointerlockchange', this.handlePointerLockChange);
        window.addEventListener('mousemove', this.handleMouseMove);
        window.addEventListener('mouseup', this.handleMouseUp);
        canvas.addEventListener('mousedown', this.handleMouseDown);
        canvas.addEventListener('click', this.handleCanvasClick);
    }

    private readonly handleKeyDown = (event: KeyboardEvent): void => {
        if (event.code === 'KeyP' && !event.repeat) {
            event.preventDefault();
            this.onPauseToggle();
            return;
        }
        if (this.paused) return;
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight'].includes(event.code)) {
            event.preventDefault();
            this.keys.add(event.code);
        }
    };

    private readonly handleKeyUp = (event: KeyboardEvent): void => {
        this.keys.delete(event.code);
    };

    private readonly handleMouseMove = (event: MouseEvent): void => {
        if (
            this.paused ||
            (document.pointerLockElement !== this.canvas && !this.dragging)
        ) {
            return;
        }
        this.lookDelta.x += event.movementX;
        this.lookDelta.y += event.movementY;
    };

    private readonly handleMouseDown = (event: MouseEvent): void => {
        if (!this.paused && event.button === 0 && document.pointerLockElement !== this.canvas) {
            this.dragging = true;
        }
    };

    private readonly handleMouseUp = (): void => {
        this.dragging = false;
    };

    private readonly handleCanvasClick = (): void => {
        if (this.paused || document.pointerLockElement === this.canvas) return;
        try {
            const request = this.canvas.requestPointerLock();
            if (request instanceof Promise) void request.catch(() => undefined);
        } catch {
            // Pointer lock is optional; movement still works if the browser declines it.
        }
    };

    private readonly handlePointerLockChange = (): void => {
        if (document.pointerLockElement !== this.canvas) this.clear();
    };

    private readonly handleVisibilityChange = (): void => {
        if (document.hidden) this.clear();
    };

    private readonly clear = (): void => {
        this.keys.clear();
        this.lookDelta.set(0, 0);
        this.dragging = false;
    };

    setPaused(paused: boolean): void {
        this.paused = paused;
        this.clear();
        if (paused && document.pointerLockElement === this.canvas) {
            document.exitPointerLock();
        }
    }

    readMovement(output: Vec2): Vec2 {
        const right = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
        const forward = (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0);
        return output.set(right, forward);
    }

    isSprinting(): boolean {
        return !this.paused && (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'));
    }

    consumeLookDelta(output: Vec2): Vec2 {
        output.copy(this.lookDelta);
        this.lookDelta.set(0, 0);
        return output;
    }

    requestPointerLock(): void {
        if (this.paused || document.pointerLockElement === this.canvas) return;
        try {
            const request = this.canvas.requestPointerLock();
            if (request instanceof Promise) void request.catch(() => undefined);
        } catch {
            // The browser may not allow pointer lock in embedded or restricted contexts.
        }
    }

    destroy(): void {
        this.clear();
        window.removeEventListener('keydown', this.handleKeyDown);
        window.removeEventListener('keyup', this.handleKeyUp);
        window.removeEventListener('blur', this.clear);
        document.removeEventListener('visibilitychange', this.handleVisibilityChange);
        document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
        window.removeEventListener('mousemove', this.handleMouseMove);
        window.removeEventListener('mouseup', this.handleMouseUp);
        this.canvas.removeEventListener('mousedown', this.handleMouseDown);
        this.canvas.removeEventListener('click', this.handleCanvasClick);
    }
}
