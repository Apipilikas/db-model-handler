import { FieldValue } from "../fieldValue";
import { BaseArray } from "./baseArray";

export class FieldValueArray extends BaseArray<FieldValue> {

    /**
     * Finds the {@link FieldValue} that matches with the given field name.
     * @param fieldName The name of the {@link Field}.
     * @returns The {@link FieldValue}.
     */
    findByFieldName(fieldName : string) : FieldValue {
        return this.strictFind(fieldValue => fieldValue.fieldName == fieldName, null, `No field found with name [${fieldName}]`);
    }
}