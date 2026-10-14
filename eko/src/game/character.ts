import { Entity } from 'playcanvas';
import { addPrimitive, type Palette } from './primitives';
import type { Vec3Tuple } from './types';

export type CharacterRig = {
    root: Entity;
    animate: (deltaTime: number, speed: number) => void;
};

export function createCharacter(parent: Entity, palette: Palette): CharacterRig {
    const root = new Entity('Player');
    parent.addChild(root);

    const rig = new Entity('Player character rig');
    root.addChild(rig);

    const part = (
        name: string,
        type: 'box' | 'sphere' | 'cylinder' | 'capsule',
        position: Vec3Tuple,
        scale: Vec3Tuple,
        material: Palette[string],
        rotation: Vec3Tuple = [0, 0, 0]
    ) => addPrimitive(rig, name, type, position, scale, material, { rotation, castsShadows: true });

    part('Teal overshirt', 'box', [0, 1.19, 0], [0.84, 0.88, 0.48], palette.shirtTeal);
    part('Shoulder seam', 'box', [0, 1.54, 0.015], [1.02, 0.18, 0.49], palette.shirtTeal);
    part('Ochre chest stripe', 'box', [0.19, 1.2, 0.251], [0.11, 0.72, 0.035], palette.shirtOchre, [0, 0, -13]);
    part('Waistband', 'box', [0, 0.78, 0], [0.58, 0.2, 0.38], palette.pants);
    part('Neck', 'cylinder', [0, 1.65, 0], [0.22, 0.26, 0.22], palette.skin);
    part('Head', 'sphere', [0, 1.79, 0.025], [0.56, 0.62, 0.53], palette.skinLight);
    part('Hair', 'sphere', [0, 1.99, 0.01], [0.58, 0.34, 0.56], palette.hair);
    part('Left ear', 'sphere', [-0.29, 1.78, 0.03], [0.12, 0.17, 0.13], palette.skin);
    part('Right ear', 'sphere', [0.29, 1.78, 0.03], [0.12, 0.17, 0.13], palette.skin);
    for (const side of [-1, 1]) {
        part('Eye', 'sphere', [side * 0.105, 1.82, 0.275], [0.07, 0.075, 0.045], palette.black);
    }
    part('Nose', 'sphere', [0, 1.72, 0.3], [0.09, 0.12, 0.105], palette.skin);

    const leftLeg = new Entity('Left leg');
    leftLeg.setLocalPosition(-0.2, 0.78, 0);
    rig.addChild(leftLeg);
    addPrimitive(leftLeg, 'Left trouser leg', 'box', [0, -0.34, 0], [0.28, 0.72, 0.31], palette.pants, {
        castsShadows: true
    });
    addPrimitive(leftLeg, 'Left trainer', 'box', [0, -0.71, 0.08], [0.34, 0.17, 0.48], palette.shoe, {
        castsShadows: true
    });

    const rightLeg = new Entity('Right leg');
    rightLeg.setLocalPosition(0.2, 0.78, 0);
    rig.addChild(rightLeg);
    addPrimitive(rightLeg, 'Right trouser leg', 'box', [0, -0.34, 0], [0.28, 0.72, 0.31], palette.pants, {
        castsShadows: true
    });
    addPrimitive(rightLeg, 'Right trainer', 'box', [0, -0.71, 0.08], [0.34, 0.17, 0.48], palette.shoe, {
        castsShadows: true
    });

    const leftArm = new Entity('Left arm');
    leftArm.setLocalPosition(-0.51, 1.48, 0);
    rig.addChild(leftArm);
    addPrimitive(leftArm, 'Left sleeve', 'capsule', [0, -0.3, 0], [0.25, 0.66, 0.26], palette.shirtTeal, {
        castsShadows: true
    });
    addPrimitive(leftArm, 'Left hand', 'sphere', [0, -0.64, 0.03], [0.2, 0.2, 0.2], palette.skinLight);

    const rightArm = new Entity('Right arm');
    rightArm.setLocalPosition(0.51, 1.48, 0);
    rig.addChild(rightArm);
    addPrimitive(rightArm, 'Right sleeve', 'capsule', [0, -0.3, 0], [0.25, 0.66, 0.26], palette.shirtTeal, {
        castsShadows: true
    });
    addPrimitive(rightArm, 'Right hand', 'sphere', [0, -0.64, 0.03], [0.2, 0.2, 0.2], palette.skinLight);

    let gaitTime = 0;
    return {
        root,
        animate(deltaTime, speed) {
            const blend = Math.min(speed / 3.8, 1);
            gaitTime += deltaTime * (4.6 + speed * 2.4);
            const stride = Math.sin(gaitTime) * 0.58 * blend;
            leftLeg.setLocalEulerAngles(stride * 57.2958, 0, 0);
            rightLeg.setLocalEulerAngles(-stride * 57.2958, 0, 0);
            leftArm.setLocalEulerAngles(-stride * 36, 0, 0);
            rightArm.setLocalEulerAngles(stride * 36, 0, 0);
            rig.setLocalPosition(0, Math.abs(Math.sin(gaitTime * 2)) * 0.035 * blend, 0);
        }
    };
}
