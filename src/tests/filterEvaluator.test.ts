import {describe, expect, test} from '@jest/globals'
import { Field } from "../field";
import { Model } from "../model";


class CountryModel extends Model {
    private _codeField: Field
    private _nameField : Field
    private _totalVotes : Field
    private _isBig : Field

    constructor() {
        super("Country");
    }

    override initModel(): void {
        this._codeField = this.pushNewField("code", String, false, true);
        this._codeField.nonStored = true;
        this._nameField = this.pushNewField("name", String, false, false);
        this._totalVotes = this.pushNewField("totalVotes", Number, false, false);
        this._isBig = this.pushNewField("isBig", Boolean, false, false);
    }

    get codeField() {
        return this._codeField;
    }

    get nameField() {
        return this._nameField;
    }

}

let model = new CountryModel();
model.pushNewRecord("code1", "name1", 1, false);
model.pushNewRecord("code2", "name2", 2, true);
model.pushNewRecord("code3", "name3", 3, false);
model.pushNewRecord("code4", "name4", 4, true);

describe("Testing model filter selector",() => {
    test("FilterSelector : totalVotes = 2", testFilterSelect1);
    test("FilterSelector : code = 'code1'", testFilterSelect2);
    test("FilterSelector : code IN ('code1', 'code2')", testFilterSelect3);
    test("FilterSelector : NOT(code = 'code1')", testFilterSelect4);
    test("FilterSelector : isBig = true", testFilterSelect5);
    test("FilterSelector : isBig = 'true'", testFilterSelect6);
    test("FilterSelector : isBig IN [true, false]", testFilterSelect7);
    test("FilterSelector : code = 'code1' AnD name = 'name1' aNd totalVotes = '1' ANd isBig = false", testFilterSelect8);
    test("FilterSelector : isBig = 2", testFilterSelect9);
    test("FilterSelector : code = true and name = 2", testFilterSelect10);
})

function testFilterSelect1() {
    expect(model.select("totalVotes = 2")[0].getValue("code")).toBe("code2");
}

function testFilterSelect2() {
    expect(model.select("code = 'code1'")[0].getValue("code")).not.toBe("code2");
}

function testFilterSelect3() {
    let selectedRecords = model.select("code IN ('code1', 'code2')");
    expect(selectedRecords[0].getValue("code")).toBe("code1");
    expect(selectedRecords[1].getValue("code")).toBe("code2");
}

function testFilterSelect4() {
    let selectedRecords = model.select("NOT (code = 'code1')");
    expect(selectedRecords[0].getValue("code")).toBe("code2");
}

function testFilterSelect5() {
    let selectedRecords = model.select("isBig = true");
    expect(selectedRecords.length).toBe(2);
}

function testFilterSelect6() {
    let selectedRecords = model.select("isBig = 'true'");
    expect(selectedRecords.length).toBe(2);
}

function testFilterSelect7() {
    let selectedRecords = model.select("isBig IN [true, false]");
    expect(selectedRecords.length).toBe(4);
}

function testFilterSelect8() {
    let selectedRecords = model.select("code = 'code1' AnD name = 'name1' aNd totalVotes = '1' ANd isBig = false");
    expect(selectedRecords.length).toBe(1);

    const selectedRecord = selectedRecords[0];
    expect(selectedRecord.getValue("code")).toBe("code1");
    expect(selectedRecord.getValue("name")).toBe("name1");
    expect(selectedRecord.getValue("totalVotes")).toBe(1);
    expect(selectedRecord.getValue("isBig")).toBe(false);
}

function testFilterSelect9() {
    let selectedRecords = model.select("isBig = 2");
    expect(selectedRecords.length).toBe(0);
}

function testFilterSelect10() {
    let selectedRecords = model.select("code = true and name = 2");
    expect(selectedRecords.length).toBe(0);
}