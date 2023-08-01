import { Component, Input, Output, EventEmitter, OnInit, ViewChild, OnChanges } from '@angular/core';
import { TreeviewConfig, TreeviewItem, TreeviewHelper, DropdownTreeviewComponent, TreeviewI18n } from 'ngx-treeview';
import { LookupService } from '../../service';
import { TermsList, Tree } from 'models';
import { CommonUtility } from '../../utilities';
import { DropdownTreeviewSelectI18n } from './dropdown-treeview-select-i18n';

@Component({
    selector: 'app-multiple-head',
    templateUrl: './multiple-head.component.html',
    styleUrls: ['multiple-head.component.scss'],
    providers: [
        { provide: TreeviewI18n, useClass: DropdownTreeviewSelectI18n }
    ]
})

export class MultipleHeadComponent implements OnInit, OnChanges {
    @Input()
    value: number[] = [];

    @Output()
    valueChange: EventEmitter<any> = new EventEmitter();

    @ViewChild(DropdownTreeviewComponent, { static: false }) dropdownTreeviewComponent: DropdownTreeviewComponent;

    config = TreeviewConfig.create({
        hasAllCheckBox: true,
        hasCollapseExpand: true,
        hasFilter: true,
        maxHeight: 350,
    });

    filterText: string;
    items: TreeviewItem[];

    constructor(private lookupService: LookupService) {
    }

    ngOnInit() {
        this.getData();
    }

    ngOnChanges(): void {
        this.updateSelectedItem();
    }

    private getData() {
        this.lookupService.getOutstandingFeeHeads().subscribe(result => {
            if (result && result.length > 0) {
                for (const r of result) {
                    r.text = r.headName;
                    if (r && r.termsList && r.termsList.length > 0) {
                        for (const t of r.termsList) {
                            t.text = `${t.termName} (${t.dueDate})`;
                            t.value = t.feeTermSetupId;
                        }
                        r.children = r.termsList;
                    }
                }
            }
            this.items = this.structureTree(result);
        });
    }

    private structureTree(result: Tree[]): TreeviewItem[] {
        return result.map(item => {
            const parent = new TreeviewItem({
                text: item.text,
                value: item.value,
                children: [],
                checked: false
            });
            if (item.children) {
                parent.children = this.structureTree(item.children);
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

    private selectItem(item: TreeviewItem): void {
        if (item) {
            if (this.value !== item.value) {
                this.value = item.value;
                this.valueChange.emit(item.value);
            }
        } else {
            this.value = [];
            this.valueChange.emit([]);
        }
    }
}
