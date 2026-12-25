import { Model } from "../model";
import { Schema } from "../schema";
import { AlreadyInitializedSchemaError } from "../utils/errors";
import { BaseArray } from "./baseArray";

export class ModelArray extends BaseArray<Model> {
    [key: string] : any;
    private _schema : Schema;

    constructor(schema : Schema) {
        super();
        this._schema = schema;

        return BaseArray.createStringIndexer(
            this,
            (modelName) => this.findByModelName(modelName)
        );
    }

    push(...items : Model[]): number {
        if (this._schema.isInitialized) throw new AlreadyInitializedSchemaError(this._schema.schemaName);

        items.forEach(item => item.setSchema(this._schema));
        return super.push(...items);
    }

    /**
     * Finds the {@link Model} that matches with the given model name.
     * @param modelName The name of the {@link Model}.
     * @returns The {@link Model}.
     */
    findByModelName(modelName : string) {
        return this.strictFind(model => model.modelName == modelName, null, `No model found with name ${modelName}`);;
    }

    /**
     * Checks whether the array contains a {@link Model} or not.
     * @param modelName The name of the {@link Model}.
     * @returns `true` if a matching {@link Model} exists in the array, otherwise `false`.
     */
    contains(modelName : string) {
        let model = this.find(model => model.modelName == modelName);
        return model != null;
    }
}