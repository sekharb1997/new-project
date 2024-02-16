import { Component, Input, Output, EventEmitter, OnInit, ViewChild, OnChanges } from '@angular/core';
import { TreeviewConfig, TreeviewItem, TreeviewHelper, DropdownTreeviewComponent, TreeviewI18n } from 'ngx-treeview';
import { Tree } from 'models';
import { DropdownTreeviewSelectI18n } from './dropdown-treeview-select-i18n';
import { CommonUtility, LookupService } from 'projects/common/src/lib';
import { StudentPromoteDemoteService } from '../../../core/service/student-promote-demote.service';

@Component({
    selector: 'app-promote-demote-classroom',
    templateUrl: './promote-demote-classroom.component.html',
    styleUrls: ['promote-demote-classroom.component.scss'],
    providers: [
        { provide: TreeviewI18n, useClass: DropdownTreeviewSelectI18n }
    ]
})

export class StudentPromoteDemoteClassroomComponent implements OnInit, OnChanges {

    @Input()
    value: number;

    @Input()
    type: number;

    @Input()
    fromClassRoomId: number;

    @Input()
    data: any[] = null;

    @Output()
    valueChange: EventEmitter<any> = new EventEmitter();

    @ViewChild(DropdownTreeviewComponent, { static: false }) dropdownTreeviewComponent: DropdownTreeviewComponent;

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


    constructor(public i18n: TreeviewI18n, private studentPromoteDemoteService: StudentPromoteDemoteService) {
        this.dropdownTreeviewSelectI18n = i18n as DropdownTreeviewSelectI18n;
    }

    ngOnInit() {
        this.getData();
    }

    ngOnChanges(): void {
        this.updateSelectedItem();
    }

    getData() {
        if (this.fromClassRoomId && this.fromClassRoomId != undefined) {
            if (this.type != null && this.type == 0) {
                if (!this.data) {
                    this.studentPromoteDemoteService.promoteClassroom(this.fromClassRoomId).subscribe(result => {
                        this.items = this.structureTree(result);
                        this.updateSelectedItem();
                    })
                } else {
                    this.items = this.structureTree(this.data);
                    this.updateSelectedItem();
                }
            } else if (this.type != null && this.type == 1) {
                if (!this.data) {
                    this.studentPromoteDemoteService.demoteClassroom(this.fromClassRoomId).subscribe((result:any) => {
                        this.items = this.structureTreeDemote(result[0].children);
                        console.log(this.items);
                        this.updateSelectedItem();
                    })
                } else {
                    this.items = this.structureTree(this.data);
                    this.updateSelectedItem();
                }
            }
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

    private structureTreeDemote(result: Tree[]): TreeviewItem[] {
        const uniqueItems = [];
        const resultTree = [];
        result.forEach(item => {

            const isExist = uniqueItems.find(e => e == item.parent);
            if (!isExist) {
                uniqueItems.push(item.parent);
                const parent = new TreeviewItem({
                    text: item.parent ? item.parent : '',
                    value: item,
                    children: []
                });

                const sameParent = result.filter(e => e.parent == item.parent);
                const childs = [];
                sameParent.forEach(e => {
                    const child = new TreeviewItem({
                        text: e.text ? e.text : '',
                        value: e,
                        children: []
                    });
                    childs.push(child);
                })

                parent.children = childs;

                resultTree.push(parent);
            }
        })

        return resultTree;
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
            if (this.dropdownTreeviewComponent) {
                this.dropdownTreeviewComponent.onSelectedChange([item]);
            }
            if (item) {
                if (this.value !== item.value.value) {
                    this.value = item.value.value;
                    this.valueChange.emit(item.value.value);
                }
            }
        }
    }
}
