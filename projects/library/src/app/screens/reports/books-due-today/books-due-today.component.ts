import { Component, OnInit } from '@angular/core';
import { ReportService, } from '@library-core';
import { Transaction } from 'models';
import { CommonConstant, DateUtility, ExcelExportService } from 'projects/common/src/public-api';

@Component({
    templateUrl: './books-due-today.component.html',
    styleUrls: ['books-due-today.component.scss']
})

export class BooksDueTodayReportsComponent implements OnInit {

    transactions: Transaction[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        direction: 'ASC',
        size: CommonConstant.defaultPageSize,
        orderBy: 'id',
        page: 0
    }
    total: number;

    constructor(private reportService: ReportService, private exportService: ExcelExportService) {
    }

    ngOnInit() {
        this.getTransactionData();
    }

    private getTransactionData() {
        this.loading = true;
        const dueDate = DateUtility.dateToString(new Date());
        const params = {
            dueDate,
            ...this.search
        }
        this.reportService.transactionByDueDate(params).subscribe(result => {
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
        const dueDate = DateUtility.dateToString(new Date());
        const params = {
            dueDate,
            ...this.search,
            page: 0,
            size: this.total
        }
        this.reportService.transactionByDueDate(params).subscribe(result => {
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
            this.exportService.exportAsExcelFile(data, "Books Due today");
        });
    }

}
