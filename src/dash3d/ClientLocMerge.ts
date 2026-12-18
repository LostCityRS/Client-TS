import Linkable from '#/datastruct/Linkable.js';

export default class ClientLocMerge extends Linkable {
    readonly level: number;
    readonly layer: number;
    readonly x: number;
    readonly z: number;
    readonly id: number;
    readonly angle: number;
    readonly shape: number;
    readonly endTime: number;

    constructor(level: number, x: number, z: number, layer: number, id: number, shape: number, angle: number, endTime: number) {
        super();
        this.level = level;
        this.layer = layer;
        this.x = x;
        this.z = z;
        this.id = id;
        this.angle = angle;
        this.shape = shape;
        this.endTime = endTime;
    }
}
