import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { BookSummary, Purchase, Transaction, WaitingList } from 'models';
import { BookService, TransactionsService, WaitingListService, PurchaseService } from '@library-core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ReturnBookPopupComponent } from '@library-shared';

@Component({
    selector: 'book-dashboard-overview',
    templateUrl: './overview.component.html',
    styleUrls: ['overview.component.scss']
})

export class BookDashboardOverviewComponent implements OnInit {

    @Input()
    bookId: number;

    @Output()
    setTab: EventEmitter<number> = new EventEmitter();

    bookSummaryData: BookSummary;
    transactions: Transaction[];
    purchaseHistoryData: Purchase[];
    waitingListData: WaitingList[];
    bookModalRef: BsModalRef;

    constructor(private bookService: BookService, private transactionsService: TransactionsService,
        private waitingListService: WaitingListService, private purchaseService: PurchaseService, private modalService: BsModalService) {
    }

    ngOnInit() {
        this.getBookSummary();
        this.getHistoryData();
        this.getTransactionData();
        this.getWaitingListData();
    }

    getBookSummary() {
        this.bookService.summary(this.bookId).subscribe(x => {
            this.bookSummaryData = x;
        })
    }

    getWaitingListData() {
        this.waitingListService.bookWise(this.bookId).subscribe(x => {
            this.waitingListData = x;
        })
    }

    getHistoryData() {
        this.purchaseService.book(this.bookId).subscribe(x => {
            this.purchaseHistoryData = x;
        })
    }

    getTransactionData() {
        this.transactionsService.bookTransactions(this.bookId).subscribe(x => {
            this.transactions = x;
        })
    }

    returnBook(item: Transaction) {
        const initialState = {
            transactions: { ...item }
        };
        this.bookModalRef = this.modalService.show(ReturnBookPopupComponent, { initialState });
        this.bookModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.getTransactionData();
            }
        })
    }

}
