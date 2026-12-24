import { Record } from "../record";
import { DataTypeValidator } from "../utils/dataTypeValidator";
import { RecordUtils } from "../utils/recordUtils";
import { FilterOperator, FilterNodeType, IFilterNode } from "./filterNode";
import { FilterParser } from "./filterParser";

export class FilterEvaluator {
    private _record : Record;
    private _nodeRoot : IFilterNode | null;

    private constructor(record : Record, nodeRoot : IFilterNode | null) {
        this._record = record;
        this._nodeRoot = nodeRoot;
    }

    static evaluateTree(record : Record, nodeRoot : IFilterNode | null) {
        let evaluator = new FilterEvaluator(record, nodeRoot);
        return evaluator.evaluateTree();
    }

    private evaluateTree() : boolean {
        if (this._nodeRoot == null) return false;

        return this.evaluateSubTree(this._nodeRoot);
    }

    private evaluateSubTree(node : IFilterNode | null) : any {
        if (node?.type == FilterNodeType.EXPRESSION) {
            switch (node.operator) {
                case FilterOperator.NOT:
                    return !this.evaluateSubTree(node.rightNode);
                case FilterOperator.AND:
                    return this.evaluateSubTree(node.leftNode) && this.evaluateSubTree(node.rightNode);
                case FilterOperator.OR:
                    return this.evaluateSubTree(node.leftNode) || this.evaluateSubTree(node.rightNode);
            }

            const [leftValue, rightValue] = this.evaluateComparison(node);

            switch (node.operator) {
                case FilterOperator.Equal:
                    return leftValue == rightValue;
                case FilterOperator.NOTEqual:
                    return leftValue != rightValue;
                case FilterOperator.Greater:
                    return leftValue > rightValue;
                case FilterOperator.GreaterOREqual:
                    return leftValue >= rightValue;
                case FilterOperator.Less:
                    return leftValue < rightValue;
                case FilterOperator.LessOREqual:
                    return leftValue <= rightValue;
                case FilterOperator.IN:
                    return (rightValue as string[])?.includes(leftValue);
                case FilterOperator.NONE:
                    break;
            }
        }
        else if (node?.type == FilterNodeType.FIELD) {
            return RecordUtils.getRecordValue(this._record, node.value);
        }
        else if (node?.type == FilterNodeType.VALUE) {
            return FilterParser.replaceQuotes(node.value, 0);
        }
        else if (node?.type == FilterNodeType.VALUES) {
            return this.getValuesSeperatedList(node);
        }

        return null;
    }

    private evaluateComparison(node : IFilterNode) {
        const leftValue = this.evaluateSubTree(node.leftNode);
        let rightValue = this.evaluateSubTree(node.rightNode);

        if (node.leftNode?.type == FilterNodeType.FIELD) {
            const dataType = this._record.model.fields.findByFieldName(node.leftNode.value).dataType;
            const validator = DataTypeValidator.resolve(dataType);

            switch (node.rightNode?.type) {
                case FilterNodeType.VALUE:
                    rightValue = validator.tryParseValue(rightValue);
                    break;
                case FilterNodeType.VALUES:
                    rightValue = (rightValue as string[]).map(value => validator.tryParseValue(value));
                    break;
            }
        }

        return [leftValue, rightValue];
    }

    private getValuesSeperatedList(node : IFilterNode) {
        let value = FilterParser.replaceChars(node.value, 0);
        value = value.replace(/\'/gi, "");
        let values = value.split(",").map(val => val.trim());
        return values;
    }
}