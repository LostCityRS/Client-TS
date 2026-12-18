import Linkable from '#/datastruct/Linkable.js';
import type Model from '#/dash3d/Model.js';

export default class ModelSource extends Linkable {
    getTempModel(): Model | null {
        return null;
    }
}
