import SeqType from '#/config/SeqType.js';

import Linkable from '#/datastruct/Linkable.js';

export default class ClientLocAnim extends Linkable {
    level: number;
    readonly layer: number;
    readonly x: number;
    readonly z: number;
    readonly id: number;
    readonly anim: SeqType;
    animFrame: number;
    animCycle: number;

    constructor(id: number, level: number, layer: number, x: number, z: number, anim: SeqType, randomFrame: boolean) {
        super();

        this.level = level;
        this.layer = layer;
        this.x = x;
        this.z = z;
        this.id = id;
        this.anim = anim;

        if (randomFrame && anim.loops !== -1 && anim.delay) {
            this.animFrame = (Math.random() * anim.numFrames) | 0;
            this.animCycle = (Math.random() * anim.delay[this.animFrame]) | 0;
        } else {
            this.animFrame = -1;
            this.animCycle = 0;
        }
    }
}
