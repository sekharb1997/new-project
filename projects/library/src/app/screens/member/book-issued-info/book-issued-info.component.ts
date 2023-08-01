import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Transaction } from 'models';
import { TransactionStatus } from '@library-core';

@Component({
    selector: 'app-member-book-issued-info',
    templateUrl: './book-issued-info.component.html',
    styleUrls: ['book-issued-info.component.scss']
})

export class MemberBookIssuedInfoComponent {

    @Input()
    transactions: Transaction[];

    @Output()
    viewAllClicked: EventEmitter<void> = new EventEmitter();

    constructor() {
    }

    getStatusStyle(item: Transaction): string {
        switch (item.txnStatus) {
            case TransactionStatus.Issued:
                return new Date(item.expectedReturnDate) < new Date() ? 'text-danger' : '';

            case TransactionStatus.Returned:
                return new Date(item.expectedReturnDate) < new Date(item.actualReturnDate) ? 'text-danger' : '';

            default:
                return '';
        }
    }

}
