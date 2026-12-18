import type ModelSource from '#/dash3d/ModelSource.js';

// Sprites are an abstract entity - a model to be rendered.
// It can be a Loc, Player, NPC, or another renderable class
export default class Sprite {
    // level
    lev: number;
    readonly y: number;
    readonly x: number;
    readonly z: number;

    model: ModelSource | null;
    readonly angle: number;

    readonly minTileX: number;
    readonly maxTileX: number;
    readonly minTileZ: number;
    readonly maxTileZ: number;
    readonly typecode: number;
    readonly typecode2: number;

    distance: number = 0;
    cycle: number = 0;

    constructor(level: number, y: number, x: number, z: number, model: ModelSource | null, angle: number, minTileX: number, maxTileX: number, minTileZ: number, maxTileZ: number, typecode: number, info: number) {
        this.lev = level;
        this.y = y;
        this.x = x;
        this.z = z;
        this.model = model;
        this.angle = angle;
        this.minTileX = minTileX;
        this.maxTileX = maxTileX;
        this.minTileZ = minTileZ;
        this.maxTileZ = maxTileZ;
        this.typecode = typecode;
        this.typecode2 = info;
    }
}
