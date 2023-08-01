import { Injectable } from '@angular/core';
import { TreeviewItem, TreeviewSelection, DefaultTreeviewI18n } from 'ngx-treeview';

@Injectable()
export class DropdownTreeviewSelectI18n extends DefaultTreeviewI18n {
    private internalSelectedItem: TreeviewItem;

    set selectedItem(value: TreeviewItem) {
        this.internalSelectedItem = value;
    }

    get selectedItem(): TreeviewItem {
        return this.internalSelectedItem;
    }

    getText(): string {
        if (this.internalSelectedItem) {
            let result = '';
            if (this.internalSelectedItem.value.parent) {
                result += this.internalSelectedItem.value.parent;
                result += ' - ';
            }
            result += this.internalSelectedItem.text;
            return result;
        }
        return 'Select Category and SubCategory';
    }
}