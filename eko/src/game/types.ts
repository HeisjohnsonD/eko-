export type CollisionBox = {
    x: number;
    z: number;
    halfX: number;
    halfZ: number;
    topY?: number;
};

export type Vec3Tuple = [number, number, number];

export type WorldData = {
    colliders: CollisionBox[];
    playerStart: Vec3Tuple;
};
