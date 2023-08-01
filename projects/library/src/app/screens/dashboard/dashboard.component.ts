import { Component, OnInit } from '@angular/core';
import {
    MemberService, BookService, TransactionsService,
    SubscriptionsService, ChartColor, PunchDataService,
    TransactionStatus, ReportService, CommonConstant
} from '@library-core';
import { Transaction } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { DashboardIssueBookPopupComponent } from './issue-book-popup/issue-book-popup.component';
import { DateUtility } from 'projects/common/src/public-api';

type FilterType = "DAILY" | "WEEKLY" | "MONTHLY";

@Component({
    templateUrl: './dashboard.component.html',
    styleUrls: ['dashboard.component.scss']
})

export class DashboardComponent implements OnInit {

    memberCount: number = 0;
    bookCount: number = 0;
    transactionCount: number = 0;
    transactions: Transaction[];
    statusReportData: any;
    colorScheme = ChartColor;
    activeFilter: FilterType = "DAILY";
    overallReportData: any[];
    noOverAllReportData: boolean = false;
    bookIssueModalRef: BsModalRef;

    constructor(private memberService: MemberService, private bookService: BookService,
        private transactionsService: TransactionsService, private subscriptionService: SubscriptionsService,
        private punchDataService: PunchDataService, private modalService: BsModalService,
        private reportService: ReportService) {
    }

    ngOnInit() {
        this.getMemberCount();
        this.getBookCount();
        this.getTransactionsCount();
        this.getDelayedReturnData();
        this.getSubscriptionReportByStatus();
        this.getPunchVisitorData();
    }

    private getMemberCount() {
        this.memberService.activeMemberCount().subscribe(x => {
            this.memberCount = x;
        })
    }

    private getBookCount() {
        this.bookService.totalCount().subscribe(x => {
            this.bookCount = x;
        })
    }

    private getTransactionsCount() {
        this.transactionsService.count().subscribe(x => {
            this.transactionCount = x;
        })
    }

    private getDelayedReturnData() {
        const date = DateUtility.dateToString(new Date());

        const params = {
            dueDate: date,
            status: TransactionStatus.Overdue,
            direction: 'ASC',
            size: CommonConstant.defaultPageSize,
            orderBy: 'issueDate',
            page: 0
        };;
        this.reportService.transactions(params).subscribe(x => {
            this.transactions = x.content;
        })
    }

    private getSubscriptionReportByStatus() {
        this.subscriptionService.reportByStatus().subscribe(x => {
            this.statusReportData = Object.keys(x).map(key => {
                return {
                    name: key,
                    value: x[key]
                }
            })
        })
    }

    private getPunchVisitorData() {
        const params: any = {
            reportType: this.activeFilter,
            toDate: DateUtility.dateToString(new Date())
        }
        switch (this.activeFilter) {
            case "MONTHLY":
                params.fromDate = DateUtility.dateToString(DateUtility.addMonths(new Date(), -1));
                break;
            case "WEEKLY":
                params.fromDate = DateUtility.dateToString(DateUtility.addDays(new Date(), -5));
                break;

            case "DAILY":
                params.fromDate = DateUtility.dateToString(new Date())
                break;
            default:
                break;
        }
        this.punchDataService.visitorReport(params).subscribe(x => {
            this.noOverAllReportData = Object.keys(x || {}).length === 0;
            this.overallReportData = [
                {
                    "name": "Punch Data",
                    "series": [
                    ]
                }
            ];

            this.overallReportData[0].series = Object.keys(x || {}).map(key => {
                return {
                    name: key,
                    value: x[key]
                }
            })

        })
    }

    filterChange(filter: FilterType) {
        this.activeFilter = filter;
        this.getPunchVisitorData();
    }

    axisFormat(val) {
        if (val && val % 1 === 0) {
            return val.toLocaleString();
        } else {
            return '';
        }
    }

    issueBookClick() {
        const initialState = {
        };
        this.bookIssueModalRef = this.modalService.show(DashboardIssueBookPopupComponent, { initialState });
        this.bookIssueModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.getTransactionsCount();
            }
        });
    }

}
