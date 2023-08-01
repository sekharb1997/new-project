import { Component, OnInit } from '@angular/core';
import { ReportService, TransactionStatus, } from '@library-core';
import { Transaction } from 'models';
import { ActivatedRoute } from '@angular/router';
import { FormGroup, FormBuilder } from '@angular/forms';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { CommonConstant, ExcelExportService, DateUtility, DefaultDateOption } from 'projects/common/src/public-api';

@Component({
    templateUrl: './transactions.component.html',
    styleUrls: ['transactions.component.scss']
})

export class TransactionsReportsComponent implements OnInit {

    transactions: Transaction[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        direction: 'ASC',
        size: CommonConstant.defaultPageSize,
        orderBy: 'id',
        page: 0
    }
    total: number;
    frmSearch: FormGroup;
    statusData: string[] = [];
    reportName: string = 'Transaction List';
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };

    constructor(private formBuilder: FormBuilder, private activatedRoute: ActivatedRoute,
        private reportService: ReportService, private exportService: ExcelExportService) {
        this.createForm();
    }

    ngOnInit() {
        this.activatedRoute.queryParams.subscribe(params => {
            if (params['status']) {
                this.frmSearch.controls['status'].setValue(params['status']);

                switch (params['status']) {
                    case TransactionStatus.Issued:
                        this.reportName = "Issued Books Report"
                        break;
                    case TransactionStatus.Overdue:
                        this.reportName = "Overdue Report"
                        break;
                    default:
                        break;
                }
            }
            this.getTransactionData();

        })

        this.getStatuData();
    }

    private createForm() {
        this.frmSearch = this.formBuilder.group({
            status: null,
            date: []
        });
    }

    private getStatuData() {
        this.statusData = Object.values(TransactionStatus);
    }

    private getTransactionData() {
        this.loading = true;

        const formValue = this.frmSearch.value;
        const searchParams = Object.assign(this.search, {
            status: formValue.status
        });
        if (formValue.date) {
            searchParams.fromDate = DateUtility.dateToString(formValue.date[0]),
                searchParams.toDate = DateUtility.dateToString(formValue.date[1]);
        }

        this.reportService.transactions(searchParams).subscribe(result => {
            this.total = result.totalElements;
            this.transactions = result.content;
            this.loading = false;
        }, () => {
            this.loading = false;
        })
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getTransactionData();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    filterChanged() {
        this.setPage({ offset: 0 });
    }

    download() {

        const formValue = this.frmSearch.value;
        const searchParams = Object.assign(this.search, {
            status: formValue.status,
            page: 0,
            size: this.total
        });
        if (formValue.date) {
            searchParams.fromDate = DateUtility.dateToString(formValue.date[0]),
                searchParams.toDate = DateUtility.dateToString(formValue.date[1]);
        }

        this.reportService.transactions(searchParams).subscribe(result => {
            const data: any[] = result.content.map(x => {
                const temp = {
                    "ISBN": x.book.isbn,
                    "Title": x.book.title,
                    "Author": x.book.author,
                    "Membership Id": x.member.membershipId,
                    "Member Name": `${x.member.firstName} ${x.member.lastName}`,
                    "Issued Date": x.issueDate,
                    "Expected Return Date": x.expectedReturnDate,
                    "Status": x.txnStatus
                };
                return temp;
            })
            this.exportService.exportAsExcelFile(data, this.reportName);
        });
    }

    dateChanged(date: Date[]) {
        if (date) {
            setTimeout(() => {
                this.filterChanged();
            }, 0);
        }
    }

}
