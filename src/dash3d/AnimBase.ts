import type JagFile from '#/io/JagFile.js';
import Packet from '#/io/Packet.js';

import { TypedArray1d } from '#/util/Arrays.js';

export const enum AnimTransform {
    ORIGIN = 0,
    TRANSLATE = 1,
    ROTATE = 2,
    SCALE = 3,
    TRANSPARENCY = 5
}

export default class AnimBase {
    static list: AnimBase[] = [];

    size: number = 0;
    type: Uint8Array | null = null;
    labels: (Uint8Array | null)[] | null = null;

    static unpack(models: JagFile): void {
        const head: Packet = new Packet(models.read('base_head.dat'));
        const type: Packet = new Packet(models.read('base_type.dat'));
        const label: Packet = new Packet(models.read('base_label.dat'));

        const total: number = head.g2();
        const count: number = head.g2();
        AnimBase.list = new Array(count + 1);

        for (let i: number = 0; i < total; i++) {
            const id: number = head.g2();
            const size: number = head.g1();

            const types: Uint8Array = new Uint8Array(size);
            const labels: (Uint8Array | null)[] = new TypedArray1d(size, null);

            for (let j: number = 0; j < size; j++) {
                types[j] = type.g1();

                const labelCount: number = label.g1();
                labels[j] = new Uint8Array(labelCount);

                for (let k: number = 0; k < labelCount; k++) {
                    labels[j]![k] = label.g1();
                }
            }

            const base: AnimBase = (AnimBase.list[id] = new AnimBase());
            base.size = size;
            base.type = types;
            base.labels = labels;
        }
    }
}
