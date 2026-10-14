import {
    AppBase,
    Entity,
    StandardMaterial
} from 'playcanvas';
import { addPrimitive, createShopSignMaterial, type Palette } from './primitives';
import type { CollisionBox, Vec3Tuple, WorldData } from './types';

type BuildingSpec = {
    x: number;
    z: number;
    width: number;
    depth: number;
    height: number;
    side: -1 | 1;
    color: string;
    kind: 'home' | 'shop' | 'workshop';
    sign?: string;
    roof: number;
};

class WorldBuilder {
    readonly root: Entity;
    readonly colliders: CollisionBox[] = [];
    private readonly app: AppBase;
    private readonly palette: Palette;

    constructor(app: AppBase, palette: Palette) {
        this.app = app;
        this.palette = palette;
        this.root = new Entity('Aiyetoro Mainland');
        app.root.addChild(this.root);
    }

    box(
        name: string,
        position: Vec3Tuple,
        size: Vec3Tuple,
        material: StandardMaterial,
        solid = false,
        castsShadows = false,
        rotation: Vec3Tuple = [0, 0, 0]
    ): Entity {
        const entity = addPrimitive(this.root, name, 'box', position, size, material, {
            rotation,
            castsShadows
        });
        if (solid) {
            this.colliders.push({
                x: position[0],
                z: position[2],
                halfX: size[0] * 0.5,
                halfZ: size[2] * 0.5,
                topY: position[1] + size[1] * 0.5
            });
        }
        return entity;
    }

    cylinder(
        name: string,
        position: Vec3Tuple,
        size: Vec3Tuple,
        material: StandardMaterial,
        rotation: Vec3Tuple = [0, 0, 0],
        solid = false,
        castsShadows = false
    ): Entity {
        const entity = addPrimitive(this.root, name, 'cylinder', position, size, material, {
            rotation,
            castsShadows
        });
        if (solid) {
            this.colliders.push({
                x: position[0],
                z: position[2],
                halfX: Math.max(size[0], size[2]) * 0.45,
                halfZ: Math.max(size[0], size[2]) * 0.45,
                topY: position[1] + size[1] * 0.5
            });
        }
        return entity;
    }

    cone(
        name: string,
        position: Vec3Tuple,
        size: Vec3Tuple,
        material: StandardMaterial,
        rotation: Vec3Tuple = [0, 0, 0]
    ): Entity {
        return addPrimitive(this.root, name, 'cone', position, size, material, { rotation });
    }

    private addGroundAndRoads(): void {
        this.box('Sandy ground', [0, -0.12, 0], [184, 0.31, 142], this.palette.ground);

        const roadY = 0.034;
        const roadThickness = 0.052;
        const roadWidth = 12;
        const mainSegments: Array<[number, number]> = [
            [-86, -34],
            [-22, 21],
            [33, 86]
        ];
        for (const [start, end] of mainSegments) {
            this.box(
                'Aiyetoro Road',
                [(start + end) / 2, roadY, 0],
                [end - start, roadThickness, roadWidth],
                this.palette.road
            );
        }
        for (const x of [-28, 27]) {
            this.box('Connected side street', [x, roadY, 0], [roadWidth, roadThickness, 128], this.palette.road);
        }

        const sidewalkY = 0.034;
        const sidewalkThickness = 0.052;
        const walkWidth = 6.5;
        const mainWalkSegments: Array<[number, number]> = [
            [-86, -41],
            [-15, 14],
            [40, 86]
        ];
        for (const side of [-1, 1] as const) {
            for (const [start, end] of mainWalkSegments) {
                this.box(
                    'Main street pavement',
                    [(start + end) / 2, sidewalkY, side * 10.2],
                    [end - start, sidewalkThickness, walkWidth],
                    this.palette.sidewalk
                );
            }
            for (const x of [-28, 27]) {
                for (const [start, end] of [
                    [-64, -7],
                    [7, 64]
                ]) {
                    this.box(
                        'Side street pavement',
                        [x + side * 10.2, sidewalkY, (start + end) / 2],
                        [walkWidth, sidewalkThickness, end - start],
                        this.palette.sidewalk
                    );
                }
            }
        }

        for (const side of [-1, 1] as const) {
            const curbZ = side * 6.45;
            for (const [start, end] of [
                [-86, -34],
                [-22, 21],
                [33, 86]
            ]) {
                this.box(
                    'Concrete curb',
                    [(start + end) / 2, 0.095, curbZ],
                    [end - start, 0.12, 0.28],
                    this.palette.curb,
                    false,
                    false
                );
            }
            for (const x of [-28, 27]) {
                this.box(
                    'Side street curb',
                    [x + side * 6.45, 0.095, 0],
                    [0.28, 0.12, 128],
                    this.palette.curb
                );
            }
        }

        for (const [start, end] of mainSegments) {
            for (let x = start + 3; x < end - 1; x += 8) {
                this.box('Painted center dash', [x, 0.067, 0], [3.5, 0.018, 0.13], this.palette.paint);
            }
            for (const side of [-1, 1] as const) {
                this.box(
                    'Road edge line',
                    [(start + end) / 2, 0.067, side * 5.35],
                    [end - start, 0.018, 0.11],
                    this.palette.paint
                );
            }
        }

        for (const x of [-28, 27]) {
            for (let z = -61; z < 62; z += 9) {
                if (Math.abs(z) < 10) continue;
                this.box('Side street center dash', [x, 0.067, z], [0.13, 0.018, 4.2], this.palette.paint);
            }
            for (let xOffset = -4.8; xOffset <= 4.8; xOffset += 2.3) {
                this.box(
                    'Crosswalk stripe',
                    [x + xOffset, 0.068, 0],
                    [0.72, 0.02, 10.5],
                    this.palette.paint
                );
            }
            for (const side of [-1, 1] as const) {
                this.box(
                    'Side street crossing stripe',
                    [x + side * 7.25, 0.068, 0],
                    [0.66, 0.02, 11],
                    this.palette.paint
                );
            }
        }

        this.box('Roadside storm drain', [0, 0.066, 6.18], [158, 0.022, 0.14], this.palette.roadEdge);
        this.box('Roadside storm drain', [0, 0.066, -6.18], [158, 0.022, 0.14], this.palette.roadEdge);
        for (let x = -78; x <= 78; x += 3.5) {
            for (const z of [-6.18, 6.18]) {
                this.box('Drain grate', [x, 0.08, z], [0.1, 0.012, 0.18], this.palette.steel);
            }
        }
    }

    private addWindows(spec: BuildingSpec, frontZ: number, count: number): void {
        const frame = this.palette.signCream;
        const glass = this.palette.glass;
        const left = spec.x - (count - 1) * 1.85;
        const rows = spec.height > 6 ? 2 : 1;
        for (let row = 0; row < rows; row++) {
            const y = row === 0 ? 2.15 : Math.min(spec.height - 1.2, 5.15);
            for (let index = 0; index < count; index++) {
                const x = left + index * 3.7;
                if (Math.abs(x - spec.x) < 1.1 && spec.kind !== 'home') continue;
                this.box('Window frame', [x, y, frontZ], [1.72, 1.4, 0.16], frame);
                this.box('Deep blue window', [x, y + 0.03, frontZ - spec.side * 0.1], [1.38, 1.04, 0.035], glass);
                this.box(
                    'Window divider',
                    [x, y, frontZ - spec.side * 0.13],
                    [0.08, 1.12, 0.035],
                    this.palette.white
                );
                this.box(
                    'Window sill',
                    [x, y - 0.69, frontZ - spec.side * 0.11],
                    [1.82, 0.12, 0.26],
                    this.palette.concrete
                );
            }
        }
    }

    private addCompound(spec: BuildingSpec): void {
        const halfWidth = spec.width / 2 + 2.1;
        const halfDepth = spec.depth / 2 + 2.1;
        const frontZ = spec.z - spec.side * halfDepth;
        const backZ = spec.z + spec.side * halfDepth;
        const y = 0.68;
        const wallHeight = 1.24;
        const gateCenter = spec.x + spec.width * 0.12;
        const gateHalf = 1.65;
        const leftStart = spec.x - halfWidth;
        const rightEnd = spec.x + halfWidth;
        const leftLength = gateCenter - gateHalf - leftStart;
        const rightLength = rightEnd - (gateCenter + gateHalf);
        if (leftLength > 0.5) {
            this.box(
                'Compound wall',
                [leftStart + leftLength / 2, y, frontZ],
                [leftLength, wallHeight, 0.32],
                this.palette.concrete,
                true,
                true
            );
        }
        if (rightLength > 0.5) {
            this.box(
                'Compound wall',
                [gateCenter + gateHalf + rightLength / 2, y, frontZ],
                [rightLength, wallHeight, 0.32],
                this.palette.concrete,
                true,
                true
            );
        }
        for (const xSide of [-1, 1]) {
            this.box(
                'Compound side wall',
                [spec.x + xSide * halfWidth, y, (frontZ + backZ) / 2],
                [0.32, wallHeight, spec.depth + 4.2],
                this.palette.concrete,
                true
            );
        }
        this.box(
            'Compound rear wall',
            [spec.x, y, backZ],
            [spec.width + 4.2, wallHeight, 0.32],
            this.palette.concrete,
            true
        );

        for (const postX of [gateCenter - gateHalf, gateCenter + gateHalf]) {
            this.box('Gate post', [postX, 1.05, frontZ], [0.42, 2.1, 0.48], this.palette.plasterOchre, true, true);
        }
        for (const hingeSide of [-1, 1]) {
            const hingeX = gateCenter + hingeSide * gateHalf;
            for (let index = 0; index < 5; index++) {
                this.box(
                    'Open metal gate bar',
                    [hingeX, 0.73, frontZ + spec.side * (0.18 + index * 0.28)],
                    [0.09, 1.42, 0.09],
                    this.palette.rust
                );
            }
            this.box(
                'Open gate top rail',
                [hingeX, 1.42, frontZ + spec.side * 0.75],
                [0.12, 0.1, 1.45],
                this.palette.rust
            );
        }
    }

    private addBuilding(spec: BuildingSpec): void {
        const baseY = 0.06;
        this.box(
            spec.kind === 'shop' ? 'Shopfront' : spec.kind === 'workshop' ? 'Mechanic workshop' : 'Mainland home',
            [spec.x, baseY + spec.height / 2, spec.z],
            [spec.width, spec.height, spec.depth],
            this.palette[spec.color],
            true,
            true
        );

        const faceZ = spec.z - spec.side * (spec.depth / 2 + 0.09);
        const windowCount = Math.max(1, Math.floor((spec.width - 1.8) / 3.7));
        this.addWindows(spec, faceZ, Math.min(4, windowCount));

        const doorX = spec.x + spec.width * 0.12;
        this.box('Timber front door', [doorX, 1.05, faceZ - spec.side * 0.09], [1.02, 2.0, 0.12], this.palette.wood);
        this.box(
            'Door transom',
            [doorX, 2.22, faceZ - spec.side * 0.16],
            [0.64, 0.34, 0.04],
            this.palette.glassLight
        );

        if (spec.kind === 'shop' || spec.kind === 'workshop') {
            if (spec.kind === 'workshop') {
                this.box(
                    'Workshop roller shutter',
                    [spec.x + spec.width * 0.2, 1.45, faceZ - spec.side * 0.12],
                    [spec.width * 0.45, 2.65, 0.14],
                    this.palette.steel
                );
                for (let line = 0; line < 8; line++) {
                    this.box(
                        'Shutter rib',
                        [spec.x + spec.width * 0.2, 0.35 + line * 0.31, faceZ - spec.side * 0.2],
                        [spec.width * 0.43, 0.035, 0.035],
                        this.palette.chrome
                    );
                }
            }
            const signPaper = spec.kind === 'workshop' ? '#285b4a' : '#f1ddb1';
            const signInk = spec.kind === 'workshop' ? '#f3e4c3' : '#31533f';
            const signMaterial = createShopSignMaterial(
                this.app,
                spec.sign ?? 'EKO STORE',
                signInk,
                signPaper
            );
            const signY = Math.min(spec.height - 0.62, spec.kind === 'workshop' ? 3.65 : 3.05);
            this.box(
                'Fictional shop sign',
                [spec.x, signY, faceZ - spec.side * 0.2],
                [Math.min(spec.width - 1, 8), 0.88, 0.16],
                signMaterial
            );
            if (spec.kind === 'shop') {
                this.box(
                    'Shop awning',
                    [spec.x, 2.47, faceZ - spec.side * 0.86],
                    [spec.width * 0.9, 0.18, 1.45],
                    this.palette.awningRed
                );
                for (let stripe = 0; stripe < 6; stripe++) {
                    const x = spec.x - spec.width * 0.43 + stripe * (spec.width * 0.86 / 5);
                    this.box(
                        'Awning stripe',
                        [x, 2.49, faceZ - spec.side * 0.88],
                        [0.7, 0.19, 1.46],
                        stripe % 2 === 0 ? this.palette.awningCream : this.palette.awningRed
                    );
                }
            }
        } else if (spec.height > 6.2) {
            const balconyZ = faceZ - spec.side * 0.65;
            this.box('Balcony slab', [spec.x + 1.7, 4.35, balconyZ], [4.0, 0.18, 1.35], this.palette.concrete);
            this.box('Balcony front rail', [spec.x + 1.7, 4.88, balconyZ - spec.side * 0.58], [4.0, 0.08, 0.08], this.palette.steel);
            for (let rail = 0; rail < 7; rail++) {
                this.box(
                    'Balcony baluster',
                    [spec.x - 0.1 + rail * 0.6, 4.63, balconyZ - spec.side * 0.58],
                    [0.06, 0.5, 0.06],
                    this.palette.steel
                );
            }
        }

        if (spec.roof === 0) {
            this.box(
                'Flat roof parapet',
                [spec.x, spec.height + 0.31, spec.z],
                [spec.width + 0.45, 0.48, spec.depth + 0.45],
                this.palette.concrete
            );
            this.box(
                'Roof inner surface',
                [spec.x, spec.height + 0.57, spec.z],
                [spec.width - 0.45, 0.12, spec.depth - 0.45],
                this.palette.roof
            );
            this.cylinder(
                'Rooftop water tank',
                [spec.x + spec.width * 0.26, spec.height + 1.45, spec.z + spec.side * spec.depth * 0.23],
                [1.5, 1.7, 1.5],
                this.palette.waterTank,
                [0, 0, 0],
                false,
                true
            );
            this.cylinder(
                'Tank stand',
                [spec.x + spec.width * 0.26, spec.height + 0.78, spec.z + spec.side * spec.depth * 0.23],
                [1.72, 0.22, 1.72],
                this.palette.steel
            );
        } else {
            const roofY = spec.height + 0.22;
            this.box(
                'Sloping roof',
                [spec.x, roofY, spec.z - spec.depth * 0.19],
                [spec.width + 0.8, 0.22, spec.depth * 0.58],
                this.palette.roof,
                false,
                true,
                [-24, 0, 0]
            );
            this.box(
                'Sloping roof',
                [spec.x, roofY, spec.z + spec.depth * 0.19],
                [spec.width + 0.8, 0.22, spec.depth * 0.58],
                this.palette.roof,
                false,
                true,
                [24, 0, 0]
            );
        }

        if (spec.kind === 'home') {
            this.addCompound(spec);
        }

        if (spec.roof === 0) {
            this.box(
                'Air conditioner',
                [spec.x + spec.width * 0.37, 2.85, faceZ - spec.side * 0.15],
                [0.72, 0.58, 0.55],
                this.palette.white
            );
            this.box(
                'AC vent',
                [spec.x + spec.width * 0.37, 2.84, faceZ - spec.side * 0.44],
                [0.46, 0.28, 0.035],
                this.palette.steel
            );
        }
    }

    private addShopKiosk(x: number, z: number, sign: string, canopy: string): void {
        this.box('Roadside kiosk counter', [x, 0.66, z], [2.2, 1.25, 1.45], this.palette.wood, true);
        this.box('Kiosk service opening', [x, 1.7, z - 0.04], [2.3, 0.78, 0.18], this.palette.glass);
        this.box('Kiosk canopy', [x, 2.35, z], [3.3, 0.16, 2.25], this.palette[canopy]);
        for (let panel = 0; panel < 5; panel++) {
            this.box(
                'Kiosk canopy panel',
                [x - 1.28 + panel * 0.64, 2.36, z],
                [0.62, 0.18, 2.28],
                panel % 2 === 0 ? this.palette.awningCream : this.palette[canopy]
            );
        }
        const signMaterial = createShopSignMaterial(this.app, sign, '#f5e6bf', '#315849');
        this.box('Kiosk sign', [x, 2.82, z - 0.82], [2.75, 0.54, 0.14], signMaterial);
        for (let crate = 0; crate < 3; crate++) {
            this.box(
                'Roadside produce crate',
                [x - 1.42 + crate * 0.5, 0.42, z + 1.02],
                [0.44, 0.42, 0.46],
                crate === 1 ? this.palette.awningRed : this.palette.leaf
            );
        }
    }

    private addTree(x: number, z: number, height: number): void {
        this.cylinder(
            'Street tree trunk',
            [x, height * 0.38, z],
            [0.68, height * 0.8, 0.68],
            this.palette.trunk,
            [0, 0, 0],
            true
        );
        this.cone('Low-poly tree crown', [x, height * 0.9, z], [height * 0.72, height * 0.78, height * 0.72], this.palette.leaf);
        this.cone(
            'Tree crown highlight',
            [x, height * 1.13, z],
            [height * 0.56, height * 0.56, height * 0.56],
            this.palette.leafLight
        );
    }

    private addStreetlight(x: number, z: number): void {
        this.cylinder('Streetlight pole', [x, 3.5, z], [0.3, 7, 0.3], this.palette.steel, [0, 0, 0], true, true);
        this.box('Streetlight arm', [x + 0.72, 6.85, z], [1.55, 0.18, 0.18], this.palette.steel);
        this.box('Streetlight head', [x + 1.45, 6.63, z], [0.72, 0.2, 0.48], this.palette.signCream);
    }

    private addUtilityPole(x: number, z: number): void {
        this.cylinder('Utility pole', [x, 4.25, z], [0.52, 8.5, 0.52], this.palette.trunk, [0, 0, 0], true, true);
        this.box('Utility cross arm', [x, 7.65, z], [2.6, 0.2, 0.22], this.palette.wood);
        for (let peg = -1; peg <= 1; peg++) {
            this.cylinder(
                'Insulator',
                [x + peg * 0.82, 7.95, z],
                [0.18, 0.45, 0.18],
                this.palette.white
            );
        }
    }

    private addOverheadWires(): void {
        const poles = [-78, -44, -5, 38, 77];
        for (let index = 0; index < poles.length - 1; index++) {
            const start = poles[index];
            const end = poles[index + 1];
            if (start === undefined || end === undefined) continue;
            const length = end - start;
            for (const lane of [-0.8, 0, 0.8]) {
                this.box(
                    'Overhead utility wire',
                    [(start + end) / 2, 7.95, 14.55 + lane],
                    [length, 0.045, 0.045],
                    this.palette.black
                );
            }
        }
    }

    private addDanfo(x: number, z: number): void {
        const van = new Entity('Yellow danfo minibus');
        van.setLocalPosition(x, 0.08, z);
        van.setLocalEulerAngles(0, 90, 0);
        this.root.addChild(van);

        const localBox = (
            name: string,
            position: Vec3Tuple,
            size: Vec3Tuple,
            material: StandardMaterial,
            rotation: Vec3Tuple = [0, 0, 0],
            castsShadows = false
        ) => addPrimitive(van, name, 'box', position, size, material, { rotation, castsShadows });
        const localCylinder = (
            name: string,
            position: Vec3Tuple,
            size: Vec3Tuple,
            material: StandardMaterial
        ) =>
            addPrimitive(van, name, 'cylinder', position, size, material, {
                rotation: [0, 0, 90],
                castsShadows: true
            });

        localBox('Danfo chassis', [0, 0.65, 0], [2.55, 0.55, 5.85], this.palette.black, [0, 0, 0], true);
        localBox('Danfo yellow body', [0, 1.48, 0], [2.4, 1.95, 5.7], this.palette.danfo, [0, 0, 0], true);
        localBox('Danfo white roof', [0, 2.53, -0.15], [2.45, 0.3, 4.7], this.palette.white, [0, 0, 0], true);
        localBox('Green danfo stripe', [0, 1.05, 0], [2.42, 0.28, 5.75], this.palette.danfoBand);
        localBox('Front windscreen', [0, 2.03, 2.87], [2.05, 0.86, 0.08], this.palette.glass);
        localBox('Rear window', [0, 2.03, -2.87], [1.9, 0.75, 0.08], this.palette.glass);
        localBox('Front bumper', [0, 0.72, 3.0], [2.5, 0.22, 0.2], this.palette.chrome);
        localBox('Front grille', [0, 1.22, 2.97], [0.9, 0.34, 0.09], this.palette.black);
        localBox('Route board', [0, 2.68, 2.82], [1.4, 0.28, 0.08], this.palette.signGreen);
        for (const xSide of [-1, 1]) {
            for (const z of [-1.85, -0.5, 0.9, 2.15]) {
                localBox(
                    'Danfo side window',
                    [xSide * 1.22, 2.03, z],
                    [0.08, 0.75, 0.88],
                    this.palette.glass
                );
            }
            localBox('Danfo side stripe', [xSide * 1.23, 1.08, 0], [0.06, 0.22, 5.55], this.palette.white);
            for (const z of [-1.92, 1.92]) {
                localCylinder('Danfo tire', [xSide * 1.29, 0.58, z], [0.78, 0.78, 0.32], this.palette.tire);
                localCylinder('Danfo wheel hub', [xSide * 1.47, 0.58, z], [0.36, 0.36, 0.34], this.palette.chrome);
            }
        }
        for (const xSide of [-0.82, 0.82]) {
            localBox('Danfo headlamp', [xSide, 1.37, 3.0], [0.36, 0.3, 0.1], this.palette.signCream);
        }
        this.colliders.push({ x, z, halfX: 3.1, halfZ: 1.35, topY: 2.8 });
    }

    private addParkedCar(x: number, z: number): void {
        const car = new Entity('Parked compact car');
        car.setLocalPosition(x, 0.07, z);
        car.setLocalEulerAngles(0, 90, 0);
        this.root.addChild(car);
        const carPaint = this.palette.plasterBlue;
        const body = addPrimitive(car, 'Compact car body', 'box', [0, 0.72, 0], [1.9, 0.85, 3.7], carPaint, {
            castsShadows: true
        });
        body.render!.castShadows = true;
        addPrimitive(car, 'Car roof', 'box', [0, 1.35, -0.18], [1.5, 0.6, 1.9], this.palette.glassLight);
        addPrimitive(car, 'Car bonnet', 'box', [0, 0.87, 1.27], [1.8, 0.35, 1.12], carPaint);
        for (const xSide of [-0.98, 0.98]) {
            for (const wheelZ of [-1.15, 1.15]) {
                addPrimitive(car, 'Car wheel', 'cylinder', [xSide, 0.43, wheelZ], [0.66, 0.66, 0.3], this.palette.tire, {
                    rotation: [0, 0, 90]
                });
            }
        }
        this.colliders.push({ x, z, halfX: 2.0, halfZ: 1.1, topY: 1.9 });
    }

    build(): WorldData {
        this.addGroundAndRoads();

        const buildings: BuildingSpec[] = [
            { x: -70, z: -27, width: 13, depth: 12, height: 6.8, side: -1, color: 'plasterMint', kind: 'home', roof: 0 },
            { x: -50, z: -27, width: 15, depth: 13, height: 7.2, side: -1, color: 'plasterCoral', kind: 'shop', sign: "MAMA T'S KITCHEN", roof: 1 },
            { x: -38, z: 26, width: 13, depth: 12, height: 6.4, side: 1, color: 'plasterOchre', kind: 'home', roof: 1 },
            { x: -10, z: -27, width: 14, depth: 13, height: 8.2, side: -1, color: 'plasterBlue', kind: 'home', roof: 0 },
            { x: -8, z: 26, width: 14, depth: 12, height: 6.8, side: 1, color: 'plasterRose', kind: 'shop', sign: 'ALAGBO MART', roof: 0 },
            { x: 11, z: -27, width: 13, depth: 12, height: 6.5, side: -1, color: 'plasterOchre', kind: 'shop', sign: 'BISI PROVISIONS', roof: 1 },
            { x: 10, z: 27, width: 15, depth: 13, height: 8.2, side: 1, color: 'plasterMint', kind: 'home', roof: 0 },
            { x: 48, z: 27, width: 17, depth: 13, height: 6.6, side: 1, color: 'plasterCoral', kind: 'workshop', sign: 'IKEJA FIX GARAGE', roof: 1 },
            { x: 67, z: -27, width: 14, depth: 12, height: 7.3, side: -1, color: 'plasterLilac', kind: 'home', roof: 0 },
            { x: -48, z: -46, width: 13, depth: 11, height: 6.1, side: -1, color: 'plasterRose', kind: 'shop', sign: 'EKO PHONE REPAIRS', roof: 1 },
            { x: -7, z: -49, width: 14, depth: 12, height: 7.4, side: -1, color: 'plasterOchre', kind: 'home', roof: 0 },
            { x: 6, z: 49, width: 15, depth: 12, height: 7.1, side: 1, color: 'plasterBlue', kind: 'shop', sign: 'SISI BAKES', roof: 1 },
            { x: 47, z: -49, width: 14, depth: 12, height: 6.4, side: -1, color: 'plasterMint', kind: 'home', roof: 1 },
            { x: 48, z: 49, width: 14, depth: 12, height: 6.2, side: 1, color: 'plasterRose', kind: 'home', roof: 0 }
        ];
        for (const spec of buildings) {
            this.addBuilding(spec);
        }

        this.addShopKiosk(-4.5, 35, 'EKO CORNER', 'awningRed');
        this.addShopKiosk(8.5, 38, 'FRESH PEPPER', 'leaf');
        this.box('Market stall bench', [3.5, 0.48, 43.6], [2.5, 0.18, 0.8], this.palette.wood, true);
        this.box('Market stall table', [3.5, 1.1, 43.6], [2.7, 0.14, 1.0], this.palette.wood);
        for (let crate = 0; crate < 4; crate++) {
            this.box(
                'Market produce basket',
                [2.5 + crate * 0.65, 1.35, 43.4],
                [0.52, 0.38, 0.48],
                crate % 2 === 0 ? this.palette.awningRed : this.palette.leaf
            );
        }

        for (const [x, z, height] of [
            [-78, 14.3, 8.4],
            [-33, 14.3, 8.7],
            [42, 14.3, 8.6],
            [78, -14.3, 8.5],
            [-41, -14.3, 8.2],
            [35, -14.3, 8.4],
            [-39, 41, 7.8],
            [42, -39, 7.6],
            [48, 63, 8.4],
            [-48, -62, 7.8]
        ] as Array<[number, number, number]>) {
            this.addTree(x, z, height);
        }

        for (const [x, z] of [
            [-66, 7.2],
            [34, -7.2],
            [68, 7.2],
            [-35, -14.7],
            [42, 14.7]
        ]) {
            this.addStreetlight(x, z);
        }

        for (const x of [-78, -44, -5, 38, 77]) {
            this.addUtilityPole(x, 14.55);
        }
        this.addOverheadWires();

        this.addDanfo(-4, 3.7);
        this.addParkedCar(-60, -3.9);

        return {
            colliders: this.colliders,
            playerStart: [-8.32, 0.06, -9.1]
        };
    }
}

export function createEnvironment(app: AppBase, palette: Palette): WorldData {
    return new WorldBuilder(app, palette).build();
}

