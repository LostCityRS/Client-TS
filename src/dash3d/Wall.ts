import ModelSource from '#/dash3d/ModelSource.js';

export default class Wall {
    readonly y: number;
    readonly x: number;
    readonly z: number;
    readonly type1: number;
    readonly type2: number;
    model1: ModelSource | null;
    model2: ModelSource | null;
    readonly typecode: number;
    readonly typecode2: number;

    constructor(y: number, x: number, z: number, type1: number, type2: number, model1: ModelSource | null, model2: ModelSource | null, typecode: number, typecode2: number) {
        this.y = y;
        this.x = x;
        this.z = z;
        this.type1 = type1;
        this.type2 = type2;
        this.model1 = model1;
        this.model2 = model2;
        this.typecode = typecode;
        this.typecode2 = typecode2;
    }
}
