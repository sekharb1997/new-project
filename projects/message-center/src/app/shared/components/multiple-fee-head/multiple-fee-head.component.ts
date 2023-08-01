import { Component, Input, Output, EventEmitter, OnInit, ViewChild, OnChanges } from '@angular/core';
import { TreeviewConfig, TreeviewItem, TreeviewHelper, DropdownTreeviewComponent, TreeviewI18n } from 'ngx-treeview';
import { TermsList, Tree } from 'models';
import { DropdownTreeviewSelectI18n } from './dropdown-treeview-select-i18n';
import { CommonUtility, LookupService } from 'projects/common/src/lib';
import { MessageService } from '../../../core/service';

@Component({
    selector: 'app-multiple-fee-head',
    templateUrl: './multiple-fee-head.component.html',
    styleUrls: ['multiple-fee-head.component.scss'],
    providers: [
        { provide: TreeviewI18n, useClass: DropdownTreeviewSelectI18n }
    ]
})

export class MultipleFeeHeadComponent implements OnInit, OnChanges {
    @Input()
    value: number[] = [];

    @Input()
    academicYear: any;

    @Input()
    classRoomIds: any[] = [];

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

    constructor(private messageService: MessageService) {
    }

    ngOnInit() {
        this.getData();
    }

    ngOnChanges(): void {
        this.updateSelectedItem();
    }

    private getData() {
        this.messageService.getFeeHead(this.academicYear, this.classRoomIds).subscribe(result => {
            if (result && result.length > 0) {
                for (const r of result) {
                    r.value = r.feeHead?.feeHeadSetupId;
                    r.text = r.feeHead?.headName;
                    if (r && r.termList && r.termList.length > 0) {
                        for (const t of r.termList) {
                            t.text = `${t.feeTerm?.termName}`;
                            t.value = t.feeTerm?.feeTermSetupId;
                        }
                        r.children = r.termList;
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
        } 
    }
}
