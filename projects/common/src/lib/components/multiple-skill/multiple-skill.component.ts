import { Component, Input, Output, EventEmitter, OnInit, ViewChild, OnChanges } from '@angular/core';
import { TreeviewConfig, TreeviewItem, TreeviewHelper, DropdownTreeviewComponent, TreeviewI18n } from 'ngx-treeview';
import { Category } from 'models';
import { CommonUtility } from '../../utilities';
import { DropdownTreeviewSelectI18n } from './dropdown-treeview-select-i18n';

@Component({
    selector: 'app-multiple-skill',
    templateUrl: './multiple-skill.component.html',
    styleUrls: ['multiple-skill.component.scss'],
    providers: [
        { provide: TreeviewI18n, useClass: DropdownTreeviewSelectI18n }
    ]
})

export class MultipleSkillComponent implements OnInit, OnChanges {

    @Input()
    value: number[] = [];

    @Output()
    valueChange: EventEmitter<any> = new EventEmitter();

    @ViewChild(DropdownTreeviewComponent, { static: false }) dropdownTreeviewComponent: DropdownTreeviewComponent;

    @Input()
    get skills(): Category[] { return this._skills; }
    set skills(skills: Category[]) {
        this._skills = skills;
        this.items = this.structureTree(skills);
    }
    private _skills = null;

    config = TreeviewConfig.create({
        hasAllCheckBox: true,
        hasCollapseExpand: true,
        hasFilter: true,
        maxHeight: 350,
    });

    filterText: string;
    items: TreeviewItem[];


    constructor() { }

    ngOnInit() { }

    ngOnChanges(): void {
        this.updateSelectedItem();
    }

    private structureTree(result: any[], textBy: string = 'categoryName', valueBy: string = 'categoryId'): TreeviewItem[] {
        return result.map(item => {
            const parent = new TreeviewItem({
                text: item[textBy],
                value: item[valueBy],
                children: [],
                checked: false
            });
            if (item.subCategoriesList && item.subCategoriesList.length) {
                parent.children = this.structureTree(item.subCategoriesList, 'subCategoryName', 'subCategoryId');
            } else if (item.skillList && item.skillList.length) {
                parent.children = this.structureTree(item.skillList, 'skillName', 'skillId');
            }

            return parent;
        })
    }

    onSelectedChange(downlineItems: number[]): void {
        if (downlineItems) {
            if (this.value !== downlineItems) {
                this.value = downlineItems;
                this.valueChange.emit(downlineItems);
            }
        }
    }

    private updateSelectedItem(): void {
        if (CommonUtility.isNotNull(this.items)) {
            const selectedItem = TreeviewHelper.findItemInList(this.items, this.value);
            this.selectItem(selectedItem);
        }
    }

    selectItem(item: TreeviewItem): void {

        if (item) {
            if (this.value !== item.value) {
                this.value = item.value;
                this.valueChange.emit(item.value);
            }
        }
    }
}
