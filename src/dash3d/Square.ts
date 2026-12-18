import Linkable from '#/datastruct/Linkable.js';

import GroundDecor from '#/dash3d/GroundDecor.js';
import Sprite from '#/dash3d/Sprite.js';
import GroundObject from '#/dash3d/GroundObject.js';
import Ground from '#/dash3d/Ground.js';
import QuickGround from '#/dash3d/QuickGround.js';
import Wall from '#/dash3d/Wall.js';
import Decor from '#/dash3d/Decor.js';

import { TypedArray1d } from '#/util/Arrays.js';

export default class Square extends Linkable {
    // level
    lev: number;
    readonly x: number;
    readonly z: number;

    // ground level
    readonly glev: number;

    qg: QuickGround | null = null;
    g: Ground | null = null;
    w: Wall | null = null;
    d: Decor | null = null;
    gd: GroundDecor | null = null;
    obj: GroundObject | null = null;

    // sprite num
    sn: number = 0;

    // sprites
    readonly s: (Sprite | null)[] = new TypedArray1d(5, null);

    // sprite sides
    readonly ss: Int32Array = new Int32Array(5);

    // sprite mask
    sm: number = 0;

    // layer
    la: number = 0;

    // draw in the pre pass
    pre: boolean = false;

    // draw in the post pass
    post: boolean = false;

    // draw sprites
    spr: boolean = false;

    // mid mask
    mm: number = 0;

    // mid-dep mask
    md: number = 0;

    // ?: (mm - md)
    mb: number = 0;

    // post mask
    pm: number = 0;

    // below
    be: Square | null = null;

    constructor(level: number, x: number, z: number) {
        super();
        this.glev = this.lev = level;
        this.x = x;
        this.z = z;
    }
}
