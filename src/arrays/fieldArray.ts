import { Field } from "../field";
import { Model } from "../model";
import { AlreadyInitializedModelError, FieldNotFoundError } from "../utils/errors";
import { BaseArray } from "./baseArray";

export class FieldArray extends BaseArray<Field> {
    [key: string] : any;
    private _model : Model;

    constructor(model : Model) {
        super();
        this._model = model;

        return BaseArray.createStringIndexer(
            this,
            (fieldName) => this.findByFieldName(fieldName)
        );
    }

    push(...items: Field[]): number {
        if (this._model.isInitialized) throw new AlreadyInitializedModelError(this._model.modelName);

        items.forEach(item => item.setModel(this._model));
        return super.push(...items);
    }

    /**
     * Removes a {@link Field} by its name.
     * @param fieldName The name of the {@link Field}.
     * @returns The deleted {@link Field}.
     */
    removeByFieldName(fieldName : string) {
        let index = this.findIndex(field => field.fieldName == fieldName);
        return this.removeByIndex(index);
    }

    /**
     * Finds the {@link Field} that matches with the given field name.
     * @param fieldName The name of the {@link Field}.
     * @returns The {@link Field}.
     */
    findByFieldName(fieldName : string) {
        let fld = this.find(field => field.fieldName == fieldName);

        if (fld == null) throw new FieldNotFoundError(fieldName, this._model.modelName);

        return fld;
    }
}