import {
    AppBase,
    AppOptions,
    CameraComponentSystem,
    Color,
    ContainerHandler,
    Entity,
    FILLMODE_FILL_WINDOW,
    LightComponentSystem,
    RESOLUTION_AUTO,
    RenderComponentSystem,
    TextureHandler,
    createGraphicsDevice
} from 'playcanvas';
import { ThirdPersonCamera } from './game/camera';
import { createEnvironment } from './game/environment';
import { GameHud } from './game/hud';
import { InputManager } from './game/input';
import { PlayerController } from './game/player';
import { createPalette } from './game/primitives';
import './style.css';

async function startGame(): Promise<void> {
    const canvas = document.getElementById('application-canvas');
    if (!(canvas instanceof HTMLCanvasElement)) {
        throw new Error('The game canvas could not be found.');
    }

    const graphicsDevice = await createGraphicsDevice(canvas);
    graphicsDevice.maxPixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

    const options = new AppOptions();
    options.graphicsDevice = graphicsDevice;
    options.componentSystems = [RenderComponentSystem, CameraComponentSystem, LightComponentSystem];
    options.resourceHandlers = [TextureHandler, ContainerHandler];

    const app = new AppBase(canvas);
    app.init(options);
    app.setCanvasFillMode(FILLMODE_FILL_WINDOW);
    app.setCanvasResolution(RESOLUTION_AUTO);
    app.scene.ambientLight = new Color(0.55, 0.53, 0.48);

    const palette = createPalette();
    const world = createEnvironment(app, palette);

    const sun = new Entity('Warm afternoon sun');
    sun.addComponent('light', {
        type: 'directional',
        color: new Color(1, 0.82, 0.64),
        intensity: 1.35,
        castShadows: true,
        shadowResolution: 1536,
        shadowDistance: 100
    });
    sun.setEulerAngles(42, -31, 0);
    app.root.addChild(sun);

    const camera = new Entity('Third-person camera');
    camera.addComponent('camera', {
        clearColor: new Color(0.56, 0.74, 0.82),
        fov: 58,
        nearClip: 0.1,
        farClip: 240
    });
    app.root.addChild(camera);

    let input: InputManager | null = null;
    let player: PlayerController | null = null;
    let followCamera: ThirdPersonCamera | null = null;
    const hud = new GameHud(
        (paused) => {
            input?.setPaused(paused);
            if (!paused) input?.requestPointerLock();
        },
        () => {
            player?.reset();
            followCamera?.reset();
        }
    );

    input = new InputManager(canvas, () => hud.toggle());
    player = new PlayerController(app.root, input, world.colliders, world.playerStart, palette);
    followCamera = new ThirdPersonCamera(camera, player, input, world.colliders);

    const resize = (): void => {
        app.resizeCanvas();
    };
    window.addEventListener('resize', resize);
    app.on('destroy', () => {
        window.removeEventListener('resize', resize);
        input?.destroy();
        hud.destroy();
    });

    app.on('update', (deltaTime: number) => {
        if (hud.isPaused || !player || !followCamera) return;
        player.update(deltaTime, followCamera.yaw);
        followCamera.update(deltaTime);
    });
    app.start();
}

void startGame().catch((error: unknown) => {
    console.error('EKO could not start:', error);
    const message = error instanceof Error ? error.message : 'Unknown startup error';
    document.body.insertAdjacentHTML(
        'beforeend',
        '<div class="fatal-error"><strong>EKO could not start</strong><span>' + message + '</span></div>'
    );
});
