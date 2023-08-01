import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Purchase } from 'models';

@Component({
    selector: 'app-book-purchase-history',
    templateUrl: './purchase-history.component.html',
    styleUrls: ['purchase-history.component.scss']
})

export class BookPurchaseHistoryComponent {

    @Input()
    purchaseHistoryData: Purchase[];

    @Output()
    viewAllClicked: EventEmitter<void> = new EventEmitter();

    constructor() {
    }

}
