import { Component, Input, Output, EventEmitter, OnInit, ViewChild, OnChanges } from '@angular/core';
import { TreeviewConfig, TreeviewItem, TreeviewI18n } from 'ngx-treeview';
import { LookupService } from '../../service';
import { Tree } from 'models';
import { CommonUtility } from '../../utilities';
import { DropdownTreeviewSelectI18n } from './dropdown-treeview-select-i18n';
import { BsDropdownDirective } from 'ngx-bootstrap/dropdown';

@Component({
    selector: 'app-single-classroom',
    templateUrl: './single-classroom.component.html',
    styleUrls: ['single-classroom.component.scss'],
    providers: [
        { provide: TreeviewI18n, useClass: DropdownTreeviewSelectI18n }
    ]
})

export class SingleClassroomComponent implements OnInit, OnChanges {

    @Input()
    value: number;

    @Input()
    data: any[] = null;

    @Output()
    valueChange: EventEmitter<any> = new EventEmitter();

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


    constructor(
        public i18n: TreeviewI18n,
        private lookupService: LookupService
    ) {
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
            this.lookupService.classroom().subscribe(result => {
                this.items = this.structureTree(result);
                this.updateSelectedItem();
            })
        } else {
            this.items = this.structureTree(this.data);
            this.updateSelectedItem();
        }
    }

    private structureTree(result: Tree[]): TreeviewItem[] {
        return result.map(item => {
            const parent = new TreeviewItem({
                text: item.text ? item.text : '',
                value: item,
                children: []
            });
            if (item.children) {
                parent.children = this.structureTree(item.children);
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
            const selectedItem = CommonUtility.findItemInList(this.items, Number(this.value));
            this.selectItem(selectedItem);
        }
    }

    selectItem(item: TreeviewItem): void {
        if (this.dropdownTreeviewSelectI18n.selectedItem !== item) {
            this.dropdownTreeviewSelectI18n.selectedItem = item;
            if (item) {
                if (this.value !== item.value.value) {
                    this.value = item.value.value;
                    this.valueChange.emit(item.value.value);
                }
            }
        }
        if (this.dropdown) {
            this.dropdown.hide();
        }
        this.buttonLabel = this.dropdownTreeviewSelectI18n.getText();
    }
}
