import { Component, OnInit, Input } from '@angular/core';
import { Transaction } from 'models';
import { TransactionStatus, TransactionsService, } from '@library-core';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ReturnBookPopupComponent, EditTransactionsPopupComponent } from '@library-shared';
import { ExcelExportService, DateUtility, DefaultDateOption } from 'projects/common/src/public-api';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'member-dashboard-transactions',
    templateUrl: './transactions.component.html',
    styleUrls: ['transactions.component.scss']
})

export class MemberDashboardTransactionsComponent implements OnInit {

    @Input()
    memberId: number;

    transactionData: Transaction[];
    loading: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };
    date: Date[] = []
    status: any = TransactionStatus;
    bookModalRef: BsModalRef;

    constructor(private modalService: BsModalService, private transactionsService: TransactionsService,
        private excelExportService: ExcelExportService,private toastr: ToastrService) {
    }

    ngOnInit() {
        this.date.push(DateUtility.addMonths(new Date(), -3), new Date());
    }

    getTransactionData() {
        const params = {
            fromDate: DateUtility.dateToString(this.date[0]),
            toDate: DateUtility.dateToString(this.date[1]),
        };

        this.loading = true;
        this.transactionsService.memberTransactions(this.memberId, params).subscribe(x => {
            this.transactionData = x.map((item, index) => {
                const t = item;
                t.index = index;
                return t;
            });
            this.loading = false;
        }, () => {
            this.loading = false;
        })
    }

    dateChanged(date: Date[]) {
        if (date) {
            setTimeout(() => {
                this.getTransactionData();
            }, 0);
        }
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

    deleteTransaction(item: Transaction) {
        this.transactionsService.remove(item.id).subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.getTransactionData();
        })
    }

    download() {
        const data: any[] = this.transactionData.map(x => {
            const temp = {
                "Sr No": x.index + 1,
                "Title": x.book.title,
                "Author": x.book.author,
                "Issue Date": x.issueDate,
                "Expected Return Date": x.expectedReturnDate,
                "Actual Return Date": x.actualReturnDate,
                "Status": x.txnStatus
            };

            return temp;
        })
        this.excelExportService.exportAsExcelFile(data, "Member Transactions");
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

    editTransaction(item: Transaction) {
        const initialState = {
            transactions: { ...item }
        };
        this.bookModalRef = this.modalService.show(EditTransactionsPopupComponent, { initialState });
        this.bookModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.getTransactionData();
            }
        })
    }

}
