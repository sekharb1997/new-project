import { Component, Input, Output, EventEmitter, OnInit, ViewChild, OnChanges, SimpleChange } from '@angular/core';
import { TreeviewConfig, TreeviewItem, TreeviewHelper, DropdownTreeviewComponent, TreeviewI18n } from 'ngx-treeview';
import { Tree } from 'models';
import { DropdownTreeviewSelectI18n } from './dropdown-treeview-select-i18n';
import { CommonUtility, LookupService } from 'projects/common/src/lib';

@Component({
	selector: 'app-multiple-category',
	templateUrl: './multiple-category.component.html',
	styleUrls: ['multiple-category.component.scss'],
	providers: [
		{ provide: TreeviewI18n, useClass: DropdownTreeviewSelectI18n }
	]
})

export class MultipleCategoryComponent implements OnInit {
	@Input()
	value: number[] = [];
	// @Input()
	// startDate: any;
	// @Input()
	// endDate: any;

	@Output()
	valueChange: EventEmitter<any> = new EventEmitter();

	@Output()
	errorChange: EventEmitter<any> = new EventEmitter();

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

	ngOnChanges(change: SimpleChange) {
		this.updateSelectedItem();
		// if(!change.firstChange && (change['startDate']?.currentValue || change['endDate']?.currentValue)) {
		//     this.getData();
		// }
	}

	private getData() {
        this.lookupService.multipleCategory().subscribe(result => {
            this.items = this.structureTree(result);
        }, error => {
            this.items = this.structureTree([]);
        });
    }

	private structureTree(result: Tree[]): TreeviewItem[] {
		return result.map(item => {
			const parent = new TreeviewItem({
				text: item['categoryId'] ? item['subCategoryName'] : item['categoryName'],
				value: item['id'],
				children: [],
				checked: false
			});
			if (item['subCategoryList'] && item['subCategoryList'].length > 0) {
				parent.children = this.structureTree(item['subCategoryList']);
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
