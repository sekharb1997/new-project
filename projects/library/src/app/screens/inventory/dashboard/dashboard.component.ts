import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BookService } from '@library-core';
import { TabsetComponent } from 'ngx-bootstrap/tabs';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { Book } from 'models';
import { IssueBookPopupComponent } from '../issue-book-popup/issue-book-popup.component';
import { BookDashboardOverviewComponent } from './overview/overview.component';
import { BookDashboardWatingListComponent } from './waiting-list/waiting-list.component';
import { BookDashboardTransactionsComponent } from './transactions/transactions.component';
import { WaitingListPopupComponent } from '../waiting-list-popup/waiting-list-popup.component';
import { BookDashboardPurchasesComponent } from './purchases/purchases.component';
import { ToastrService } from 'ngx-toastr';


@Component({
    templateUrl: './dashboard.component.html',
    styleUrls: ['dashboard.component.scss']
})

export class BookDashboardComponent implements OnInit {

    bookData: Book;
    bookId: number;
    checkInDataLoaded: boolean;
    checkInModalRef: BsModalRef;
    bookIssueModalRef: BsModalRef;

    @ViewChild('tabs', { static: true }) tabs: TabsetComponent;
    @ViewChild('overview', { static: true }) overview: BookDashboardOverviewComponent;
    @ViewChild('waitinglist', { static: true }) waitinglist: BookDashboardWatingListComponent;
    @ViewChild('transaction', { static: true }) transaction: BookDashboardTransactionsComponent;
    @ViewChild('purchaseHistory', { static: true }) purchaseHistory: BookDashboardPurchasesComponent;

    constructor(private activatedRoute: ActivatedRoute, private router: Router,
        private bookService: BookService, private modalService: BsModalService,
        private toastr: ToastrService) {
    }

    ngOnInit() {
        this.getRouteParams();
    }

    private getRouteParams() {
        const data: Book = this.activatedRoute.snapshot.data.bookData;
        if (!data) {
            this.router.navigateByUrl('/inventory');
        } else {
            this.bookId = data.bookId;
            this.bookData = data;
        }
    }

    issueBookClick() {
        const initialState = {
            bookId: this.bookId,
        };
        this.bookIssueModalRef = this.modalService.show(IssueBookPopupComponent, { initialState });
        this.bookIssueModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.overview.getTransactionData();
                this.transaction.getTransactionData();
            }
        });
    }

    waitingListClick() {
        const initialState = {
            bookId: this.bookId,
        };
        this.bookIssueModalRef = this.modalService.show(WaitingListPopupComponent, { initialState });
        this.bookIssueModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.overview.getWaitingListData();
                this.waitinglist.getWaitingListData();
            }
        });
    }

    deleteBook() {
        this.bookService.remove(this.bookId).subscribe(x => {
            this.toastr.success('Request has been submitted successfully.','Success');
            setTimeout(() => {
                this.router.navigate(['../..'], { relativeTo: this.activatedRoute });
            }, 0);
        })
    }


    setTab(index: number) {
        this.tabs.tabs[index].active = true;
    }

    updateWaitingList() {
        this.overview.getBookSummary();
        this.overview.getWaitingListData();
    }

    updateTransactions() {
        this.overview.getBookSummary();
        this.overview.getTransactionData();
    }

    updatePurchases() {
        this.overview.getBookSummary();
        this.overview.getHistoryData();
    }

}
