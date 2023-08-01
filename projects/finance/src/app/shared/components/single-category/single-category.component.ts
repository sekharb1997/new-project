import { Component, Input, Output, EventEmitter, OnInit, ViewChild, OnChanges } from '@angular/core';
import { TreeviewConfig, TreeviewItem, TreeviewI18n } from 'ngx-treeview';
import { Tree } from 'models';
import { DropdownTreeviewSelectI18n } from './dropdown-treeview-select-i18n';
import { BsDropdownDirective } from 'ngx-bootstrap/dropdown';
import { CommonUtility, LookupService } from 'projects/common/src/lib';

@Component({
    selector: 'app-single-category',
    templateUrl: './single-category.component.html',
    styleUrls: ['single-category.component.scss'],
    providers: [
        { provide: TreeviewI18n, useClass: DropdownTreeviewSelectI18n }
    ]
})

export class SingleCategoryComponent implements OnInit, OnChanges {

    @Input()
    value: number;

    @Input()
    data: any[] = null;

    @Output()
    valueChange: EventEmitter<any> = new EventEmitter();

    @Output()
    errorChange: EventEmitter<any> = new EventEmitter();

    @ViewChild('dropdown', { static: true }) dropdown: BsDropdownDirective;

    buttonLabel: string;
    // selectedItem : 

    config = TreeviewConfig.create({
        hasAllCheckBox: false,
        hasCollapseExpand: false,
        hasFilter: true,
        maxHeight: 350,

    });

    filterText: string;
    items: TreeviewItem[];
    private dropdownTreeviewSelectI18n: DropdownTreeviewSelectI18n;


    constructor(public i18n: TreeviewI18n, private lookupService: LookupService) {
        this.dropdownTreeviewSelectI18n = i18n as DropdownTreeviewSelectI18n;
    }

    ngOnInit() {
        this.getData();
        this.buttonLabel = this.dropdownTreeviewSelectI18n.getText();
    }

    ngOnChanges(): void {
        this.updateSelectedItem();
    }

    private getData() {
        if (!this.data) {
            this.lookupService.category().subscribe(result => {
                this.items = this.structureTree(result);
                this.updateSelectedItem();
            }, err => {
                if (err.status === 406) {
                    this.errorChange.emit(true);
                }
            })
        } else {
            this.items = this.structureTree(this.data);
            this.updateSelectedItem();
        }
    }

    private structureTree(result: Tree[]): TreeviewItem[] {
        return result.map(item => {
            const parent = new TreeviewItem({
                text: item['categoryId'] ? item['subCategoryName'] : item['categoryName'],
                value: item,
                children: []
            });
            if (item['subCategoryList'] && item['subCategoryList'].length > 0) {
                parent.children = this.structureTree(item['subCategoryList']);
            }

            return parent;
        })
    }

    select(item: TreeviewItem): void {
        if (!item.children) {
            this.selectItem(item);
        }
    }

    private updateSelectedItem(): void {
        if (CommonUtility.isNotNull(this.items)) {
            const selectedItem = CommonUtility.findCategoryInList(this.items, Number(this.value));
            this.selectItem(selectedItem);
        }
    }

    selectItem(item: TreeviewItem): void {
        if (item && item != undefined) {
            if (this.dropdownTreeviewSelectI18n.selectedItem !== item) {
                this.dropdownTreeviewSelectI18n.selectedItem = item;
                if (item) {
                    if (this.value !== item.value) {
                        this.value = item.value;
                        this.valueChange.emit(item.value);
                    }
                }
            }
            if (this.dropdown) {
                this.dropdown.hide();
            }
            this.buttonLabel = this.dropdownTreeviewSelectI18n.getText();
        }
    }
}
