import { Model } from "../model";
import { Field } from "../field";
import { Relation } from "../relation";
import { Schema } from "../schema";
import { BaseArray } from "./baseArray";

export class BaseRelationArray extends BaseArray<Relation> {
    [key: string] : any;

    constructor() {
        super();

        return BaseArray.createStringIndexer(
            this,
            (relationName) => this.findByRelationName(relationName)
        );
    }

    /**
     * Removes a {@link Relation} by its name.
     * @param relationName The name of the {@link Relation}.
     * @returns The deleted {@link Relation}.
     */
    removeByRelationName(relationName : string) {
        let index = this.findIndexByRelationName(relationName);
        return super.removeByIndex(index);
    }

    /**
     * Finds the index of the {@link Relation} that matches with the given relation name.
     * @param relationName The name of the {@link Relation}.
     * @returns The index of the first matching {@link Relation}.
     */
    findIndexByRelationName(relationName : string) {
        return this.findIndex(relation => relation.relationName == relationName);
    }
    
    /**
     * Finds the {@link Relation} that matches with the given relation name.
     * @param relationName The name of the {@link Relation}.
     * @returns The {@link Relation}.
     */
    findByRelationName(relationName : string) {
        return this.find(relation => relation.relationName == relationName);
    }

    /**
     * Finds the first {@link Relation} whose parent field matches the given field name.
     * @param fieldName The name of the parent {@link Field}.
     * @returns The {@link Relation}.
     */
    findByParentFieldName(fieldName : string) {
        return this.find(relation => relation.parentField.fieldName == fieldName);
    }

    /**
     * Finds the first {@link Relation} whose child field matches the given field name.
     * @param fieldName The name of the child {@link Field}.
     * @returns The {@link Relation}.
     */
    findByChildFieldName(fieldName : string) {
        return this.find(relation => relation.childField.fieldName == fieldName);
    }

    /**
     * Filters all relations whose parent field matches the given field name.
     * @param fieldName The name of the {@link Field}.
     * @returns An array of {@link Relation} objects.
     */
    filterByParentFieldName(fieldName : string) {
        return this.filter(relation => relation.parentField.fieldName == fieldName);
    }

    /**
     * Filters all relations whose child field matches the given field name.
     * @param fieldName The name of the {@link Field}.
     * @returns An array of {@link Relation} objects.
     */
    filterByChildFieldName(fieldName : string) {
        return this.filter(relation => relation.childField.fieldName == fieldName);
    }

    /**
     * @deprecated Use {@link filterByCascadeUpdate} instead.
     */
    findCascadeUpdatedOnes() {
        return this.filter(relation => relation.cascadeUpdate);
    }

    /**
     * Filters all relations that are marked as cascade update.
     * @returns An array of {@link Relation} objects.
     */
    filterByCascadeUpdate() {
        return this.filter(relation => relation.cascadeUpdate);
    }

    /**
     * @deprecated Use {@link filterByCascadeDelete} instead.
     */
    findCascadeDeletedOnes() {
        return this.filter(relation => relation.cascadeDelete);
    }

    /**
     * Filters all relations that are marked as cascade delete.
     * @returns An array of {@link Relation} objects.
     */
    filterByCascadeDelete() {
        return this.filter(relation => relation.cascadeDelete);
    }
}

export class RelationArray extends BaseRelationArray {
    private _schema : Schema;

    constructor(schema : Schema) {
        super();
        this._schema = schema;
    }

    push(...items: Relation[]): number {
        items.forEach(item => {
            item.parentModel.childRelations.push(item);
            item.childModel.parentRelations.push(item);
        });

        return super.push(...items);
    }
}

export class RelationModelArray extends BaseRelationArray {
    private _model : Model;
    private _parentRelation : Boolean;

    constructor(model : Model, parentRelation : boolean) {
        super();
        this._model = model;
        this._parentRelation = parentRelation;
    }

    push(...items: Relation[]): number {
        items.forEach(item => {
            if (this._parentRelation) {
                if (item.childModel != this._model) {
                    throw new Error("Mismatch");
                }
            }
            else {
                if (item.parentModel != this._model) {
                    throw new Error("Mismatch");
                }
            }
        });

        return super.push(...items);
    }
}