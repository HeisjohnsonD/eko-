import { Color, Entity, PIXELFORMAT_RGBA8, StandardMaterial, Texture, type AppBase } from 'playcanvas';
import type { Vec3Tuple } from './types';

export type Palette = Record<string, StandardMaterial>;

export function createPalette(): Palette {
    const colors: Record<string, string> = {
        ground: '#b7a981',
        road: '#3c4143',
        roadEdge: '#2c3133',
        concrete: '#c9bda1',
        sidewalk: '#c9bda1',
        curb: '#d9ccb0',
        paint: '#f3e5bb',
        plasterCream: '#dfcba5',
        plasterCoral: '#c77b62',
        plasterMint: '#8da99a',
        plasterBlue: '#8198a7',
        plasterOchre: '#d0a45d',
        plasterRose: '#b87d70',
        plasterLilac: '#9d91a5',
        roof: '#aa7058',
        brick: '#9c5540',
        glass: '#28434b',
        glassLight: '#4e7377',
        wood: '#815637',
        steel: '#626b68',
        rust: '#985c43',
        white: '#eee7d4',
        black: '#202728',
        tire: '#242728',
        chrome: '#b8b9ad',
        shirtTeal: '#256b69',
        shirtOchre: '#d29543',
        pants: '#334852',
        skin: '#75452f',
        skinLight: '#925c3d',
        hair: '#171d20',
        shoe: '#282d30',
        danfo: '#efbb39',
        danfoBand: '#227260',
        awningRed: '#bd5c43',
        awningCream: '#f0d7a4',
        leaf: '#557c55',
        leafLight: '#77935a',
        trunk: '#70553d',
        waterTank: '#304441',
        signCream: '#f2dfb7',
        signGreen: '#285b4a',
        signBlue: '#264956',
        signRed: '#8c3f32',
        signOrange: '#d9783e'
    };

    return Object.fromEntries(
        Object.entries(colors).map(([name, hex]) => {
            const material = new StandardMaterial();
            material.name = name;
            material.diffuse = new Color(
                parseInt(hex.slice(1, 3), 16) / 255,
                parseInt(hex.slice(3, 5), 16) / 255,
                parseInt(hex.slice(5, 7), 16) / 255
            );
            material.gloss = 0.24;
            material.update();
            return [name, material];
        })
    );
}

export function addPrimitive(
    parent: Entity,
    name: string,
    type: 'box' | 'sphere' | 'cylinder' | 'cone' | 'capsule' | 'plane',
    position: Vec3Tuple,
    scale: Vec3Tuple,
    material: StandardMaterial,
    options: { rotation?: Vec3Tuple; castsShadows?: boolean } = {}
): Entity {
    const entity = new Entity(name);
    entity.addComponent('render', { type, material });
    entity.setLocalPosition(position[0], position[1], position[2]);
    entity.setLocalScale(scale[0], scale[1], scale[2]);
    if (options.rotation) {
        entity.setLocalEulerAngles(options.rotation[0], options.rotation[1], options.rotation[2]);
    }
    if (entity.render) {
        entity.render.castShadows = options.castsShadows ?? false;
    }
    parent.addChild(entity);
    return entity;
}

export function createShopSignMaterial(app: AppBase, label: string, ink: string, paper: string): StandardMaterial {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    if (!context) {
        const fallback = new StandardMaterial();
        fallback.diffuse = new Color(1, 1, 1);
        fallback.update();
        return fallback;
    }

    context.fillStyle = paper;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = ink;
    context.fillRect(0, 0, 18, canvas.height);
    context.fillRect(canvas.width - 18, 0, 18, canvas.height);
    context.fillStyle = '#f0c15a';
    context.fillRect(18, canvas.height - 14, canvas.width - 36, 14);
    context.fillStyle = ink;
    context.font = 'bold 48px Trebuchet MS, Arial, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    let fittedLabel = label.toUpperCase();
    while (context.measureText(fittedLabel).width > 450 && context.font !== 'bold 28px Trebuchet MS, Arial, sans-serif') {
        const fontSize = parseInt(context.font.match(/\d+/)?.[0] ?? '48', 10) - 2;
        context.font = 'bold ' + Math.max(28, fontSize) + 'px Trebuchet MS, Arial, sans-serif';
    }
    context.fillText(fittedLabel, canvas.width / 2, 61);

    const texture = new Texture(app.graphicsDevice, {
        name: 'shop-sign-' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        width: canvas.width,
        height: canvas.height,
        format: PIXELFORMAT_RGBA8
    });
    texture.setSource(canvas);

    const material = new StandardMaterial();
    material.name = 'sign-' + label;
    material.diffuse = new Color(1, 1, 1);
    material.diffuseMap = texture;
    material.gloss = 0.22;
    material.update();
    return material;
}
